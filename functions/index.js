/**
 * DU-TTES Cloud Functions (Node 20)
 */
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

/**
 * ✅ onThesisChange
 * Triggers whenever a thesis document is created or updated.
 * Updates analyticsCache and creates activityLogs securely.
 */
export const onThesisChange = functions.firestore
  .document("theses/{thesisId}")
  .onWrite(async (change, context) => {
    const thesisId = context.params.thesisId;
    const before = change.before.exists ? change.before.data() : null;
    const after = change.after.exists ? change.after.data() : null;

    const now = admin.firestore.Timestamp.now();

    // --- Activity Log ---
    const action =
      !before && after
        ? "Thesis Created"
        : before && after
        ? "Thesis Updated"
        : "Thesis Deleted";

    await db.collection("activityLogs").add({
      thesisId,
      action,
      actor: after?.updatedBy || "system",
      timestamp: now,
      before,
      after,
    });

    // --- Analytics Cache Update ---
    const statusCounts = await getThesisStatusCounts();
    await db.collection("systemAnalytics").doc("global").set(
      {
        lastUpdated: now,
        thesisCount: statusCounts.total,
        statusDistribution: statusCounts.map,
      },
      { merge: true }
    );

    console.log(`[DU-TTES] Analytics + Activity log updated for ${thesisId}`);
    return true;
  });

async function getThesisStatusCounts() {
  const snap = await db.collection("theses").get();
  const map = {};
  snap.forEach((doc) => {
    const s = doc.data().status || "Unknown";
    map[s] = (map[s] || 0) + 1;
  });
  return { total: snap.size, map };
}
