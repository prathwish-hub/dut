// functions/emailNotifications.js
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const sgMail = require("@sendgrid/mail");

// This is safe. admin.initializeApp() is idempotent.
// If called elsewhere, it won't re-initialize.
if (admin.apps.length === 0) {
  admin.initializeApp();
}
const db = admin.firestore();

// Config
const SENDGRID_KEY = functions.config().sendgrid?.key;
const FROM_EMAIL = functions.config().sendgrid?.from || "noreply@davangere.edu";
const TEST_MODE = functions.config().sendgrid?.testmode === "true";

if (SENDGRID_KEY) sgMail.setApiKey(SENDGRID_KEY);

// Template IDs from SendGrid (replace with your actual IDs)
const TEMPLATE_IDS = {
  scholarSubmission: "d-scholar-submission",
  guideApproval: "d-guide-approval",
  registrarAssign: "d-registrar-assign",
  vcAward: "d-vc-award",
  examinerInvite: "d-examiner-invite",
};

// Generic SendGrid wrapper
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
    const msg = {
      to,
      from: FROM_EMAIL,
      templateId,
      dynamic_template_data: dynamicData,
    };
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

// Helper to fetch user
async function getUserDoc(uid) {
  if (!uid) return null;
  const snap = await db.collection("users").doc(uid).get();
  return snap.exists ? snap.data() : null;
}

/**
 * Main trigger — on thesis status update
 */
exports.onThesisWorkflowUpdate = functions.firestore
  .document("theses/{thesisId}")
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const thesisId = context.params.thesisId;

    const oldStatus = before?.status;
    const newStatus = after?.status;
    
    // Only proceed if status has actually changed
    if (oldStatus === newStatus && JSON.stringify(before.assignedExaminers || []) === JSON.stringify(after.assignedExaminers || [])) {
        return null;
    }

    const scholar = await getUserDoc(after.scholarId);
    const guide = await getUserDoc(after.guideId);
    const registrarSnap = await db.collection("registrar").limit(1).get();
    const registrar = registrarSnap.empty ? null : registrarSnap.docs[0].data();
    const vcSnap = await db.collection("vc").limit(1).get();
    const vc = vcSnap.empty ? null : vcSnap.docs[0].data();

    const baseData = {
      thesis_title: after.title,
      scholar_name: scholar?.name,
      guide_name: guide?.name,
      status: newStatus,
      remarks: after.remarks || "",
      view_url: `https://du-ttes.edu/dashboard/theses/${thesisId}`,
    };

    const tasks = [];

    // 📩 1. Scholar created thesis (new document)
    if (!before) {
        if (guide?.email)
            tasks.push(
              sendEmailDynamic({
                to: guide.email,
                templateId: TEMPLATE_IDS.scholarSubmission,
                dynamicData: { ...baseData },
                meta: { thesisId, event: "scholar_submitted" },
              })
            );
    }
    
    // 📩 2. Guide approved → notify Scholar & Registrar
    if (oldStatus !== newStatus && newStatus === "Approved by Guide") {
      if (scholar?.email)
        tasks.push(
          sendEmailDynamic({
            to: scholar.email,
            templateId: TEMPLATE_IDS.guideApproval,
            dynamicData: { ...baseData },
            meta: { thesisId, event: "guide_approved" },
          })
        );
      if (registrar?.email)
        tasks.push(
          sendEmailDynamic({
            to: registrar.email,
            templateId: TEMPLATE_IDS.guideApproval,
            dynamicData: { ...baseData, recipient_name: registrar.name }, // For generic templates
            meta: { thesisId, event: "guide_forward_registrar" },
          })
        );
    }

    // 📩 3. Registrar assigns examiners
    if (
      JSON.stringify(before.assignedExaminers || []) !==
      JSON.stringify(after.assignedExaminers || [])
    ) {
      const examiners = after.assignedExaminers || [];
      for (const exId of examiners) {
        const exSnap = await db.collection("examiners").doc(exId).get();
        if (exSnap.exists) {
          const ex = exSnap.data();
          if (ex.email) {
            tasks.push(
              sendEmailDynamic({
                to: ex.email,
                templateId: TEMPLATE_IDS.examinerInvite,
                dynamicData: {
                  ...baseData,
                  examiner_name: ex.name,
                  action_url: `https://du-ttes.edu/examiner/consent/${thesisId}`,
                },
                meta: { thesisId, event: "examiner_assigned", examinerId: exId },
              })
            );
          }
        }
      }
      if (scholar?.email)
        tasks.push(
          sendEmailDynamic({
            to: scholar.email,
            templateId: TEMPLATE_IDS.registrarAssign,
            dynamicData: { ...baseData },
            meta: { thesisId, event: "registrar_assigned" },
          })
        );
    }

    // 📩 4. VC awards → notify Scholar, Guide, Registrar
    if (oldStatus !== newStatus && newStatus === "Awarded") {
      const certUrl = `https://du-ttes.edu/certificates/${thesisId}`;
      const dataWithCert = { ...baseData, certificate_url: certUrl };
      if (scholar?.email)
        tasks.push(
          sendEmailDynamic({
            to: scholar.email,
            templateId: TEMPLATE_IDS.vcAward,
            dynamicData: dataWithCert,
            meta: { thesisId, event: "vc_awarded" },
          })
        );
      if (guide?.email)
        tasks.push(
          sendEmailDynamic({
            to: guide.email,
            templateId: TEMPLATE_IDS.vcAward,
            dynamicData: { ...dataWithCert, recipient_name: guide.name },
            meta: { thesisId, event: "vc_awarded_guide" },
          })
        );
      if (registrar?.email)
        tasks.push(
          sendEmailDynamic({
            to: registrar.email,
            templateId: TEMPLATE_IDS.vcAward,
            dynamicData: { ...dataWithCert, recipient_name: registrar.name },
            meta: { thesisId, event: "vc_awarded_registrar" },
          })
        );
    }

    await Promise.all(tasks);

    // Store notification in system logs
    await db.collection("notifications").add({
      thesisId,
      title: `Thesis Status Changed`,
      message: `${before?.status || "New"} → ${newStatus}`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      recipients: [after.scholarId, after.guideId].filter(Boolean),
    });

    return null;
  });
