const functions = require("firebase-functions");
const admin = require("firebase-admin");
const sgMail = require("@sendgrid/mail");
const PDFDocument = require("pdfkit");
const { PassThrough } = require("stream");

admin.initializeApp();
const db = admin.firestore();

/* -------------------------------------------------------------------------- */
/*                               CONFIG VALUES                                */
/* -------------------------------------------------------------------------- */
const SENDGRID_KEY = functions.config().sendgrid?.key;
const FROM_EMAIL = functions.config().sendgrid?.from || "noreply@davangere.edu";
const TEST_MODE = functions.config().sendgrid?.testmode === "true";
const VC_EMAIL = functions.config().university?.vc_email;
const REGISTRAR_EMAIL = functions.config().university?.registrar_email;
if (SENDGRID_KEY) sgMail.setApiKey(SENDGRID_KEY);

const TEMPLATE_IDS = {
  scholarSubmission: "d-scholar-submission",
  guideApproval: "d-guide-approval",
  registrarAssign: "d-registrar-assign",
  vcAward: "d-vc-award",
  examinerInvite: "d-examiner-invite",
  weeklySummary: "d-weekly-summary",
};

/* -------------------------------------------------------------------------- */
/*                            EMAIL SENDER HELPER                             */
/* -------------------------------------------------------------------------- */
async function sendEmailDynamic({ to, templateId, dynamicData, meta, pdfBuffer }) {
  const logRef = await db.collection("emailLogs").add({
    to,
    templateId,
    meta,
    status: "pending",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  if (TEST_MODE) {
    await logRef.update({ status: "skipped (test mode)" });
    console.log("Skipped email (test mode):", to);
    return;
  }

  if (!SENDGRID_KEY) {
      const errorMessage = "SendGrid key is not configured. Cannot send email.";
      console.error(errorMessage);
       await logRef.update({
        status: "failed",
        error: errorMessage,
        failedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return;
  }
  
  try {
    const msg = {
      to,
      from: FROM_EMAIL,
      templateId,
      dynamic_template_data: dynamicData,
    };
    if (pdfBuffer) {
      msg.attachments = [
        {
          content: pdfBuffer.toString("base64"),
          filename: "DU-TTES_Weekly_Summary.pdf",
          type: "application/pdf",
          disposition: "attachment",
        },
      ];
    }

    await sgMail.send(msg);
    await logRef.update({
      status: "sent",
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (err) {
    const errorMessage = err.message || "An unknown SendGrid error occurred.";
    await logRef.update({
      status: "failed",
      error: errorMessage,
      failedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.error("SendGrid error:", err);
  }
}

/* -------------------------------------------------------------------------- */
/*                           DATA HELPERS & FETCHERS                          */
/* -------------------------------------------------------------------------- */
async function getUser(uid, collection = "users") {
  if (!uid) return null;
  const snap = await db.collection(collection).doc(uid).get();
  return snap.exists ? snap.data() : null;
}

/* -------------------------------------------------------------------------- */
/*                     AUTO-UPDATE ANALYTICS CACHE FUNCTION                   */
/* -------------------------------------------------------------------------- */
exports.updateAnalyticsCache = functions.pubsub
  .schedule("every 12 hours")
  .onRun(async () => {
    const thesesSnap = await db.collection("theses").get();
    const all = thesesSnap.docs.map((d) => d.data());

    const total = all.length;
    const awarded = all.filter((t) => t.status === "Awarded").length;
    const approved = all.filter((t) => t.status === "Approved by Guide").length;
    const pending = total - (awarded + approved);

    const deptCount = {};
    for (const t of all) {
      if (!t.department) continue;
      deptCount[t.department] = (deptCount[t.department] || 0) + 1;
    }

    const topDepartments = Object.entries(deptCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    await db.doc("system/analyticsCache").set({
      totalTheses: total,
      awardedTheses: awarded,
      approvedTheses: approved,
      pendingTheses: pending,
      topDepartments,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await db.collection("systemLogs").add({
      type: "analyticsCacheUpdated",
      total,
      awarded,
      approved,
      pending,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log("Analytics cache refreshed ✅");
    return null;
  });

/* -------------------------------------------------------------------------- */
/*                     FIRESTORE TRIGGER: THESIS WORKFLOW                     */
/* -------------------------------------------------------------------------- */
exports.onThesisWorkflowUpdate = functions.firestore
  .document("theses/{thesisId}")
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const thesisId = context.params.thesisId;

    const oldStatus = before.status;
    const newStatus = after.status;

    const scholar = await getUser(after.scholarId);
    const guide = await getUser(after.guideId);
    const baseData = {
      thesis_title: after.title,
      scholar_name: scholar?.name || "Scholar",
      guide_name: guide?.name || "Guide",
      status: newStatus,
      remarks: after.remarks || "",
      view_url: `https://du-ttes.edu/dashboard/theses/${thesisId}`,
    };

    const tasks = [];

    // 🧩 Scholar submits
    if (!oldStatus && newStatus === "Submitted" && guide?.email)
      tasks.push(
        sendEmailDynamic({
          to: guide.email,
          templateId: TEMPLATE_IDS.scholarSubmission,
          dynamicData: baseData,
          meta: { event: "scholar_submitted", thesisId },
        })
      );

    // 🧩 Guide approves
    if (oldStatus !== newStatus && newStatus === "Approved by Guide") {
      if (scholar?.email)
        tasks.push(
          sendEmailDynamic({
            to: scholar.email,
            templateId: TEMPLATE_IDS.guideApproval,
            dynamicData: baseData,
            meta: { event: "guide_approved", thesisId },
          })
        );
      if (REGISTRAR_EMAIL)
        tasks.push(
          sendEmailDynamic({
            to: REGISTRAR_EMAIL,
            templateId: TEMPLATE_IDS.guideApproval,
            dynamicData: baseData,
            meta: { event: "guide_forwarded_registrar", thesisId },
          })
        );
    }

    // 🧩 Registrar assigns examiners
    if (
      JSON.stringify(before.assignedExaminers || []) !==
      JSON.stringify(after.assignedExaminers || [])
    ) {
      const examiners = after.assignedExaminers || [];
      for (const exId of examiners) {
        const ex = await getUser(exId, "examiners");
        if (ex?.email)
          tasks.push(
            sendEmailDynamic({
              to: ex.email,
              templateId: TEMPLATE_IDS.examinerInvite,
              dynamicData: {
                ...baseData,
                examiner_name: ex.name,
                action_url: `https://du-ttes.edu/examiner/consent/${thesisId}`,
              },
              meta: { event: "examiner_assigned", examinerId: exId },
            })
          );
      }
      if (scholar?.email)
        tasks.push(
          sendEmailDynamic({
            to: scholar.email,
            templateId: TEMPLATE_IDS.registrarAssign,
            dynamicData: baseData,
            meta: { event: "registrar_assigned", thesisId },
          })
        );
    }

    // 🧩 VC awards
    if (oldStatus !== newStatus && newStatus === "Awarded") {
      const certUrl = `https://du-ttes.edu/certificates/${thesisId}`;
      const withCert = { ...baseData, certificate_url: certUrl };
      const recipients = [
        scholar?.email,
        guide?.email,
        REGISTRAR_EMAIL,
      ].filter(Boolean);
      for (const email of recipients)
        tasks.push(
          sendEmailDynamic({
            to: email,
            templateId: TEMPLATE_IDS.vcAward,
            dynamicData: withCert,
            meta: { event: "vc_awarded", thesisId },
          })
        );
    }

    await Promise.all(tasks);
    await db.collection("notifications").add({
      thesisId,
      title: "Thesis Status Updated",
      message: `${before.status || "New"} → ${newStatus}`,
      recipients: [after.scholarId, after.guideId],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return null;
  });

/* -------------------------------------------------------------------------- */
/*                     WEEKLY ANALYTICS + PDF ATTACHMENT                      */
/* -------------------------------------------------------------------------- */
exports.sendWeeklyAnalyticsSummary = functions.pubsub
  .schedule("every sunday 06:00")
  .timeZone("Asia/Kolkata")
  .onRun(async () => {
    const analyticsSnap = await db.doc("system/analyticsCache").get();
    const data = analyticsSnap.exists ? analyticsSnap.data() : {};

    const summary = {
      total_theses: data.totalTheses || 0,
      pending: data.pendingTheses || 0,
      approved: data.approvedTheses || 0,
      awarded: data.awardedTheses || 0,
      top_departments: data.topDepartments || [],
      last_updated: new Date().toLocaleString("en-IN"),
    };

    // 🧾 Generate PDF Summary
    const pdfBuffer = await generateSummaryPDF(summary);

    // Send to VC + Registrar
    const recipients = [VC_EMAIL, REGISTRAR_EMAIL].filter(Boolean);
    for (const to of recipients) {
      await sendEmailDynamic({
        to,
        templateId: TEMPLATE_IDS.weeklySummary,
        dynamicData: summary,
        pdfBuffer,
        meta: { event: "weekly_summary" },
      });
    }

    await db.collection("systemLogs").add({
      type: "weekly_summary_sent",
      recipients,
      summary,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log("Weekly analytics summary sent ✅");
    return null;
  });

/* -------------------------------------------------------------------------- */
/*                       PDF GENERATOR FOR WEEKLY REPORT                      */
/* -------------------------------------------------------------------------- */
async function generateSummaryPDF(data) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ margin: 40 });
    const stream = new PassThrough();
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));

    doc.fontSize(18).text("Davangere University", { align: "center" });
    doc.fontSize(14).text("DU-TTES: Weekly Thesis Summary", { align: "center" });
    doc.moveDown();

    doc.fontSize(12).text(`Generated on: ${data.last_updated}`);
    doc.moveDown();

    doc.text(`Total Theses: ${data.total_theses}`);
    doc.text(`Pending: ${data.pending}`);
    doc.text(`Approved by Guides: ${data.approved}`);
    doc.text(`Awarded: ${data.awarded}`);
    doc.moveDown();

    doc.text("Top Departments:");
    data.top_departments.forEach((d, i) =>
      doc.text(`${i + 1}. ${d.name} — ${d.count} theses`)
    );

    doc.moveDown();
    doc.text("Automated Summary • DU-TTES Cloud System", { align: "center" });
    doc.end();
  });
}
