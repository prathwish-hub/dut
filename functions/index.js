const functions = require("firebase-functions");
const admin = require("firebase-admin");
const sgMail = require("@sendgrid/mail");
admin.initializeApp();
const db = admin.firestore();

/* ----------------------------- Config Values ----------------------------- */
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

/* ----------------------------- Helper Functions ----------------------------- */
async function sendEmailDynamic({ to, templateId, dynamicData, meta }) {
  const logRef = await db.collection("emailLogs").add({
    to,
    templateId,
    meta,
    status: "pending",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  if (TEST_MODE) {
    await logRef.update({
      status: "skipped (test mode)",
      note: "Email sending disabled in test mode",
    });
    console.log("Test mode: skipped email", { to, templateId });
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
    const msg = { to, from: FROM_EMAIL, templateId, dynamic_template_data: dynamicData };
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

async function getUser(uid, collection = "users") {
  if (!uid) return null;
  const snap = await db.collection(collection).doc(uid).get();
  return snap.exists ? snap.data() : null;
}

/* --------------------------- Thesis Workflow Trigger --------------------------- */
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

    // 1️⃣ Scholar submits → Guide
    if (!oldStatus && newStatus === "Submitted") {
      if (guide?.email)
        tasks.push(
          sendEmailDynamic({
            to: guide.email,
            templateId: TEMPLATE_IDS.scholarSubmission,
            dynamicData: baseData,
            meta: { event: "scholar_submitted", thesisId },
          })
        );
    }

    // 2️⃣ Guide approves → Scholar + Registrar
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

    // 3️⃣ Registrar assigns examiners → each examiner + Scholar
    if (
      JSON.stringify(before.assignedExaminers || []) !==
      JSON.stringify(after.assignedExaminers || [])
    ) {
      const examiners = after.assignedExaminers || [];
      for (const exId of examiners) {
        const ex = await getUser(exId, "examiners");
        if (ex?.email) {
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

    // 4️⃣ VC awards → Scholar + Guide + Registrar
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
      title: `Thesis Status Updated`,
      message: `${before.status || "New"} → ${newStatus}`,
      recipients: [after.scholarId, after.guideId],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return null;
  });

/* ---------------------- Scheduled Weekly Summary Email ---------------------- */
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

    const recipients = [VC_EMAIL, REGISTRAR_EMAIL].filter(Boolean);

    for (const to of recipients) {
      await sendEmailDynamic({
        to,
        templateId: TEMPLATE_IDS.weeklySummary,
        dynamicData: summary,
        meta: { event: "weekly_summary" },
      });
    }

    await db.collection("systemLogs").add({
      type: "weekly_summary_sent",
      recipients,
      summary,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return null;
  });

// Analytics Auto Update
const { updateAnalyticsCache: analyticsAutoUpdate } = require("./analyticsAutoUpdate.js");
exports.analyticsAutoUpdate = analyticsAutoUpdate;

// Database Seeder
const { seedDatabase } = require("./seedDatabase.js");
exports.seedDatabase = seedDatabase;
