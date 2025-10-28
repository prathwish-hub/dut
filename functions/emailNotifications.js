
// functions/emailNotifications.js
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const sgMail = require("@sendgrid/mail");

// admin.initializeApp() is called in index.js, so we don't call it here again.
const db = admin.firestore();

const SENDGRID_KEY = functions.config().sendgrid?.key || process.env.SENDGRID_API_KEY;
const FROM_EMAIL = functions.config().sendgrid?.from || process.env.SENDGRID_FROM || "noreply@davangere.edu";

if (!SENDGRID_KEY) {
  console.warn("SendGrid key not found - email sends will fail. Set functions config sendgrid.key");
} else {
  sgMail.setApiKey(SENDGRID_KEY);
}

/**
 * Helper - send email via SendGrid and log to Firestore
 */
async function sendEmail({ to, subject, html, plainText, metadata = {} }) {
  const msg = {
    to,
    from: FROM_EMAIL,
    subject,
    html,
    text: plainText,
  };

  const log = {
    to,
    subject,
    template: metadata.template || null,
    thesisId: metadata.thesisId || null,
    status: "sending",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    meta: metadata,
  };

  // create log entry first
  const logRef = await db.collection("emailLogs").add(log);

  try {
    if (!SENDGRID_KEY) throw new Error("Missing SendGrid key");
    const response = await sgMail.send(msg);
    await logRef.update({
      status: "sent",
      responseStatus: response && response[0] && response[0].statusCode ? response[0].statusCode : 202,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { ok: true, refId: logRef.id };
  } catch (err) {
    await logRef.update({
      status: "failed",
      error: err.message || JSON.stringify(err),
      failedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.error("Email send error:", err);
    return { ok: false, error: err.message, refId: logRef.id };
  }
}

/**
 * Build an email body from a template with placeholders
 */
function renderTemplate(template, vars) {
  let out = template;
  Object.entries(vars || {}).forEach(([k, v]) => {
    const re = new RegExp(`{${k}}`, "g");
    out = out.replace(re, v ?? "");
  });
  return out;
}

/**
 * Templates (inline defaults) - you can migrate to SendGrid Templates and send using template IDs.
 */
const TEMPLATES = {
  scholar_submission_received: {
    subject: "Thesis Received — {THESIS_TITLE}",
    html: `<p>Dear {SCHOLAR_NAME},</p>
      <p>Your thesis <strong>{THESIS_TITLE}</strong> has been successfully submitted and is now with your guide for review.</p>
      <p>Status: <strong>{STATUS}</strong></p>
      <p>Regards,<br/>DU-TTES</p>`,
  },

  guide_approval: {
    subject: "Thesis Approved by Guide — {THESIS_TITLE}",
    html: `<p>Dear {SCHOLAR_NAME},</p>
      <p>Your thesis <strong>{THESIS_TITLE}</strong> was approved by your guide. It has been forwarded to the Registrar for verification.</p>
      <p>Remarks: {REMARKS}</p>
      <p>Regards,<br/>DU-TTES</p>`,
  },

  registrar_assigned_examiners: {
    subject: "Examiners Assigned — {THESIS_TITLE}",
    html: `<p>Dear {SCHOLAR_NAME},</p>
      <p>The Registrar has assigned examiners for your thesis <strong>{THESIS_TITLE}</strong>. You will be notified when evaluation completes.</p>
      <p>Assigned Examiners: {EXAMINERS}</p>
      <p>Regards,<br/>Registrar Office</p>`,
  },

  vc_award: {
    subject: "Congratulations — Thesis Awarded: {THESIS_TITLE}",
    html: `<p>Dear {SCHOLAR_NAME},</p>
      <p>Congratulations! Your thesis <strong>{THESIS_TITLE}</strong> has been approved and awarded by the Vice-Chancellor.</p>
      <p>Download your certificate here: <a href="{ACTION_URL}">Download Certificate</a></p>
      <p>Regards,<br/>Office of the Vice-Chancellor</p>`,
  },

  examiner_invite: {
    subject: "Request for Examination — {THESIS_TITLE}",
    html: `<p>Dear {EXAMINER_NAME},</p>
      <p>You have been requested to examine the thesis <strong>{THESIS_TITLE}</strong> submitted by {SCHOLAR_NAME}.</p>
      <p>Please visit: <a href="{ACTION_URL}">{ACTION_URL}</a> to accept or decline.</p>
    `,
  },

  generic_status: {
    subject: "Thesis Status Update — {THESIS_TITLE}",
    html: `<p>Dear {RECIPIENT_NAME},</p><p>The thesis <strong>{THESIS_TITLE}</strong> status has been updated to <strong>{STATUS}</strong>.</p>`,
  },
};

/**
 * Firestore trigger: detect relevant changes and dispatch emails
 */
exports.onThesisUpdateSendEmails = functions.firestore
  .document("theses/{thesisId}")
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const thesisId = context.params.thesisId;

    // detect status change
    const oldStatus = before?.status;
    const newStatus = after?.status;

    // detect assigned examiners change
    const oldAssigned = before?.assignedExaminers || [];
    const newAssigned = after?.assignedExaminers || [];

    const sends = [];

    // Helper to fetch user doc
    async function getUser(uid) {
      if (!uid) return null;
      const snap = await db.collection("users").doc(uid).get();
      return snap.exists ? snap.data() : null;
    }

    // prepare common vars
    const scholar = await getUser(after.scholarId);
    const guide = await getUser(after.guideId);
    // registrar & vc: get admin doc(s) - assuming single registrar/VC doc exist with known ids
    const registrarSnap = await db.collection("registrar").limit(1).get();
    const registrarDoc = registrarSnap.empty ? null : registrarSnap.docs[0].data();
    const vcSnap = await db.collection("vc").limit(1).get();
    const vcDoc = vcSnap.empty ? null : vcSnap.docs[0].data();

    const baseVars = {
      SCHOLAR_NAME: scholar?.name || "Scholar",
      THESIS_TITLE: after.title || "Untitled Thesis",
      STATUS: newStatus || "",
    };

    // 1) New submission by scholar -> notify Guide
    if (!oldStatus && newStatus === "Submitted") {
      if (guide && guide.email) {
        const tpl = TEMPLATES.scholar_submission_received;
        const html = renderTemplate(tpl.html, { ...baseVars, GUIDE_NAME: guide.name });
        sends.push(sendEmail({ to: guide.email, subject: renderTemplate(tpl.subject, baseVars), html, metadata: { thesisId, template: "scholar_submission_received" } }));
      }
      if (scholar && scholar.email) {
        const tpl = TEMPLATES.scholar_submission_received;
        const html = renderTemplate(tpl.html, baseVars);
        sends.push(sendEmail({ to: scholar.email, subject: renderTemplate(tpl.subject, baseVars), html, metadata: { thesisId, template: "scholar_submission_received" } }));
      }
    }

    // 2) Guide approval -> notify Scholar & Registrar
    if (oldStatus !== newStatus && newStatus === "Approved by Guide") {
      if (scholar && scholar.email) {
        const tpl = TEMPLATES.guide_approval;
        const vars = { ...baseVars, REMARKS: (after.guideRemarks?.text || "") };
        const html = renderTemplate(tpl.html, vars);
        sends.push(sendEmail({ to: scholar.email, subject: renderTemplate(tpl.subject, baseVars), html, metadata: { thesisId, template: "guide_approval" } }));
      }
      if (registrarDoc && registrarDoc.email) {
        const tpl = TEMPLATES.generic_status;
        const html = renderTemplate(tpl.html, { ...baseVars, RECIPIENT_NAME: registrarDoc.name });
        sends.push(sendEmail({ to: registrarDoc.email, subject: `Thesis forwarded to Registrar — ${baseVars.THESIS_TITLE}`, html, metadata: { thesisId, template: "guide_forward" } }));
      }
    }

    // 3) Registrar assigns examiners -> notify Scholar, Assigned Examiners, Guide
    if (JSON.stringify(oldAssigned) !== JSON.stringify(newAssigned) && newAssigned.length > 0) {
      // fetch examiner docs
      for (const exId of newAssigned) {
        const exSnap = await db.collection("examiners").doc(exId).get();
        if (exSnap.exists) {
          const ex = exSnap.data();
          const tpl = TEMPLATES.examiner_invite;
          const actionUrl = `https://du-ttes.example.edu/examiner/consent/${thesisId}`;
          const html = renderTemplate(tpl.html, { EXAMINER_NAME: ex.name, THESIS_TITLE: baseVars.THESIS_TITLE, SCHOLAR_NAME: baseVars.SCHOLAR_NAME, ACTION_URL: actionUrl });
          sends.push(sendEmail({ to: ex.email, subject: renderTemplate(tpl.subject, baseVars), html, metadata: { thesisId, template: "examiner_invite", examinerId: exId } }));
        }
      }
      // notify scholar
      if (scholar && scholar.email) {
        const tpl = TEMPLATES.registrar_assigned_examiners;
        const examNames = await Promise.all(newAssigned.map(async (eid) => {
          const s = await db.collection("examiners").doc(eid).get();
          return s.exists ? s.data().name : eid;
        }));
        const html = renderTemplate(tpl.html, { ...baseVars, EXAMINERS: examNames.join(", ") });
        sends.push(sendEmail({ to: scholar.email, subject: renderTemplate(tpl.subject, baseVars), html, metadata: { thesisId, template: "registrar_assigned_examiners" } }));
      }
    }

    // 4) VC award -> notify Scholar & Guide & Registrar
    if (oldStatus !== newStatus && newStatus === "Awarded") {
      const actionUrl = `https://du-ttes.example.edu/certificates/${thesisId}`;
      if (scholar && scholar.email) {
        const tpl = TEMPLATES.vc_award;
        const html = renderTemplate(tpl.html, { ...baseVars, ACTION_URL: actionUrl });
        sends.push(sendEmail({ to: scholar.email, subject: renderTemplate(tpl.subject, baseVars), html, metadata: { thesisId, template: "vc_award" } }));
      }
      if (guide && guide.email) {
        const tpl = TEMPLATES.generic_status;
        const html = renderTemplate(tpl.html, { ...baseVars, RECIPIENT_NAME: guide.name });
        sends.push(sendEmail({ to: guide.email, subject: `Your scholar's thesis awarded — ${baseVars.THESIS_TITLE}`, html, metadata: { thesisId, template: "vc_award_guide" } }));
      }
      if (registrarDoc && registrarDoc.email) {
        const tpl = TEMPLATES.generic_status;
        const html = renderTemplate(tpl.html, { ...baseVars, RECIPIENT_NAME: registrarDoc.name });
        sends.push(sendEmail({ to: registrarDoc.email, subject: `Thesis Awarded — ${baseVars.THESIS_TITLE}`, html, metadata: { thesisId, template: "vc_award_registrar" } }));
      }
    }

    // execute all sends (parallel)
    await Promise.all(sends);

    // Optionally, create a consolidated notification record
    await db.collection("notifications").add({
      thesisId,
      title: `Thesis update: ${baseVars.THESIS_TITLE}`,
      message: `Status changed: ${oldStatus} → ${newStatus}`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      recipients: [after.scholarId, after.guideId],
    });

    return null;
  });
