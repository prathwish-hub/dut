/**
 * ✅ DU-TTES Firebase Cloud Functions
 * Auto-Analytics + Immutable Logging
 */
const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

const db = admin.firestore();

// Utility to create secure log entry
async function createActivityLog(action, data, actor) {
  await db.collection("activityLogs").add({
    action,
    data,
    actor,
    timestamp: admin.firestore.FieldValue.serverTimestamp()
  });
}

// 🧠 Recompute analytics after any thesis status update
exports.updateAnalyticsCache = functions.firestore
  .document("theses/{thesisId}")
  .onWrite(async (change, context) => {
    const snapshot = await db.collection("theses").get();
    const total = snapshot.size;
    const approved = snapshot.docs.filter(d => d.data().status === "Approved").length;
    const pending = snapshot.docs.filter(d => d.data().status === "With Registrar" || d.data().status === "With Guide").length;

    await db.collection("analyticsCache").doc("summary").set({
      totalTheses: total,
      approvedTheses: approved,
      pendingTheses: pending,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await createActivityLog("analytics_updated", { total, approved, pending }, "system");
  });

// 🪵 Log any user update (for audit)
exports.logUserUpdate = functions.firestore
  .document("users/{userId}")
  .onWrite(async (change, context) => {
    const before = change.before.exists ? change.before.data() : {};
    const after = change.after.exists ? change.after.data() : {};
    await createActivityLog("user_profile_changed", { before, after }, context.params.userId);
  });

// 📧 Email Notifications
const { onThesisUpdateSendEmails } = require("./emailNotifications.js");
exports.onThesisUpdateSendEmails = onThesisUpdateSendEmails;

// Analytics Auto Update
const { updateAnalyticsCache: analyticsAutoUpdate } = require("./analyticsAutoUpdate.js");
exports.analyticsAutoUpdate = analyticsAutoUpdate;

// Database Seeder
const { seedDatabase } = require("./seedDatabase.js");
exports.seedDatabase = seedDatabase;
