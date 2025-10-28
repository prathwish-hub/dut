import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

const db = admin.firestore();

/**
 * 📊 updateAnalyticsCache()
 * Triggered whenever theses, scholars, or guides are written.
 * Keeps /systemAnalytics/global in sync in real time.
 */
export const updateAnalyticsCache = functions.firestore
  .document("{collectionId}/{docId}")
  .onWrite(async (change, context) => {
    const { collectionId } = context.params;

    // react only to main academic collections
    const validCollections = ["theses", "scholars", "guides"];
    if (!validCollections.includes(collectionId)) return null;

    try {
      const [
        scholarsSnap,
        guidesSnap,
        thesesSnap,
        examinersSnap,
        departmentsSnap,
      ] = await Promise.all([
        db.collection("scholars").get(),
        db.collection("guides").get(),
        db.collection("theses").get(),
        db.collection("examiners").get(),
        db.collection("departments").get(),
      ]);

      const totalScholars = scholarsSnap.size;
      const totalGuides = guidesSnap.size;
      const totalTheses = thesesSnap.size;
      const totalExaminers = examinersSnap.size;
      const totalDepartments = departmentsSnap.size;

      const theses = thesesSnap.docs.map((d) => d.data());

      const approved = theses.filter((t) => t.status === "Approved").length;
      const pending = theses.filter(
        (t) => t.status !== "Approved" && t.status !== "Rejected"
      ).length;
      const rejected = theses.filter((t) => t.status === "Rejected").length;

      const plagiarismAvg =
        theses.length > 0
          ? Math.round(
              theses.reduce((a, t) => a + (t.plagiarism || 0), 0) / theses.length
            )
          : 0;

      // write to global analytics
      await db.collection("systemAnalytics").doc("global").set(
        {
          totalScholars,
          totalGuides,
          totalTheses,
          totalExaminers,
          totalDepartments,
          approvedTheses: approved,
          pendingTheses: pending,
          rejectedTheses: rejected,
          avgPlagiarism: plagiarismAvg,
          lastUpdated: admin.firestore.Timestamp.now(),
        },
        { merge: true }
      );

      // log secure activity
      await db.collection("activityLogs").add({
        actor: "system-service-account",
        role: "system",
        action: `autoAnalyticsRefresh after ${collectionId} write`,
        timestamp: admin.firestore.Timestamp.now(),
        details: {
          totalScholars,
          totalGuides,
          totalTheses,
          approved,
          pending,
          rejected,
        },
      });

      console.log("✅ Analytics cache updated successfully.");
      return null;
    } catch (err) {
      console.error("❌ Error updating analytics cache:", err);
      await db.collection("activityLogs").add({
        actor: "system-service-account",
        role: "system",
        action: "analyticsUpdateError",
        error: err.message,
        timestamp: admin.firestore.Timestamp.now(),
      });
      throw err;
    }
  });
