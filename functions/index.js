// functions/index.js
const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

/**
 * Trigger: When any thesis is created or updated
 * Updates analyticsCache & creates activityLogs
 */
exports.onThesisChange = functions.firestore
  .document("theses/{thesisId}")
  .onWrite(async (change, context) => {
    const thesisId = context.params.thesisId;
    const after = change.after.exists ? change.after.data() : null;
    const before = change.before.exists ? change.before.data() : null;

    const now = admin.firestore.Timestamp.now();

    // --- 🔹 Update analyticsCache ---
    const analyticsRef = db.collection("systemAnalytics").doc("analyticsCache");
    await db.runTransaction(async (t) => {
      const doc = await t.get(analyticsRef);
      const data = doc.exists ? doc.data() : { totalTheses: 0, approved: 0, pending: 0 };
      const deltaApproved = (after?.status === "Approved" ? 1 : 0) - (before?.status === "Approved" ? 1 : 0);
      const totalTheses = data.totalTheses + (after && !before ? 1 : 0);
      const approved = (data.approved || 0) + deltaApproved;
      const pending = totalTheses - approved;
      t.set(analyticsRef, { totalTheses, approved, pending, updatedAt: now }, { merge: true });
    });

    // --- 🔹 Create activityLogs ---
    const actorRole = after?.lastUpdatedBy?.role || before?.lastUpdatedBy?.role || "system";
    const message = after
      ? `${actorRole} updated thesis "${after.title}" (${after.status})`
      : `${actorRole} removed thesis "${before.title}"`;

    await db.collection("activityLogs").add({
      thesisId,
      message,
      actor: after?.lastUpdatedBy || before?.lastUpdatedBy || null,
      timestamp: now,
      severity: "info",
    });

    console.log("✅ Analytics & Activity log updated for:", thesisId);
  });

/**
 * Secure callable function for admin dashboards
 */
exports.getAnalyticsCache = functions.https.onCall(async (data, context) => {
  if (!context.auth || !["vc", "registrar"].includes(context.auth.token.role)) {
    throw new functions.https.HttpsError("permission-denied", "Unauthorized access");
  }

  const doc = await db.collection("systemAnalytics").doc("analyticsCache").get();
  return doc.exists ? doc.data() : {};
});
