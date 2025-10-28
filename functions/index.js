import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

/**
 * 🔁 Firestore Trigger:
 * Updates analytics + logs changes automatically
 */
export const onThesisChange = functions.firestore
  .document("theses/{thesisId}")
  .onWrite(async (change, context) => {
    const thesisId = context.params.thesisId;
    const before = change.before.exists ? change.before.data() : null;
    const after = change.after.exists ? change.after.data() : null;

    const now = admin.firestore.Timestamp.now();

    // 🧾 Activity log entry
    await db.collection("activityLogs").add({
      thesisId,
      actor: after?.updatedBy || "system",
      timestamp: now,
      action: !before && after
        ? "created"
        : before && after
        ? "updated"
        : "deleted",
      before,
      after,
    });

    // 📊 Analytics cache
    const snapshot = await db.collection("theses").get();
    const stats = {};
    snapshot.forEach((doc) => {
      const s = doc.data().status || "Unknown";
      stats[s] = (stats[s] || 0) + 1;
    });

    await db.collection("systemAnalytics").doc("global").set({
      lastUpdated: now,
      totalTheses: snapshot.size,
      statusBreakdown: stats,
    });

    console.log(`[DU-TTES] Analytics + Logs updated for ${thesisId}`);
  });
