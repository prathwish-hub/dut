
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { updateAnalyticsCache } from "./analyticsAutoUpdate.js";

admin.initializeApp();
const db = admin.firestore();

export { updateAnalyticsCache };

/**
 * 🌱 seedDatabase()
 * Creates a fully interlinked sample DU-TTES database
 * and auto-assigns examiners to theses based on specialization.
 */
export const seedDatabase = functions.https.onCall(async (data, context) => {
  // Ensure only VC (super admin) can trigger this function
  if (!context.auth || context.auth.token.role !== "vc") {
    throw new functions.https.HttpsError(
      "permission-denied",
      "Only the VC (super admin) can run seedDatabase()."
    );
  }

  // ======== SAMPLE DATA ========

  // 1️⃣ Scholars
  const scholars = [
    {
      id: "sch001",
      name: "Aarav Sharma",
      email: "aarav@du.edu",
      department: "Computer Science",
      guideId: "g001",
      thesisId: "t001",
      status: "Active",
    },
    {
      id: "sch002",
      name: "Diya Menon",
      email: "diya@du.edu",
      department: "Chemistry",
      guideId: "g002",
      thesisId: "t002",
      status: "Active",
    },
  ];

  // 2️⃣ Guides
  const guides = [
    {
      id: "g001",
      name: "Dr. Priya Singh",
      email: "priya.singh@du.edu",
      department: "Computer Science",
      scholars: ["sch001"],
    },
    {
      id: "g002",
      name: "Dr. Rohan Iyer",
      email: "rohan.iyer@du.edu",
      department: "Chemistry",
      scholars: ["sch002"],
    },
  ];

  // 3️⃣ Registrar
  const registrar = {
    id: "r001",
    name: "Mr. Rajesh Kumar",
    designation: "Registrar",
    department: "Academic Affairs",
    email: "registrar@du.edu",
  };

  // 4️⃣ Vice-Chancellor (VC)
  const vc = {
    id: "v001",
    name: "Prof. Anjali Verma",
    designation: "Vice Chancellor",
    university: "Davangere University",
    email: "vc@du.edu",
  };

  // 5️⃣ Examiners
  const examiners = [
    { id: "e001", name: "Dr. Kavita Rao", specialization: "AI", email: "kavita.rao@du.edu" },
    { id: "e002", name: "Dr. Sanjay Menon", specialization: "Organic Chemistry", email: "sanjay.menon@du.edu" },
    { id: "e003", name: "Dr. Neha Kapoor", specialization: "Data Science", email: "neha.kapoor@du.edu" },
    { id: "e004", name: "Dr. Ramesh Bhat", specialization: "Physical Chemistry", email: "ramesh.bhat@du.edu" },
  ];

  // 6️⃣ Theses (auto-linked to scholars)
  const theses = [
    {
      id: "t001",
      title: "Advanced AI in Agricultural Drone Technology",
      scholarId: "sch001",
      guideId: "g001",
      department: "Computer Science",
      status: "With Registrar",
      plagiarism: 12,
      submissionDate: new Date("2024-10-26"),
      abstract:
        "This thesis explores advanced AI algorithms applied to precision agriculture through drone technology.",
      domain: "AI",
      updatedBy: "sch001",
    },
    {
      id: "t002",
      title: "Green Catalysts in Organic Reactions",
      scholarId: "sch002",
      guideId: "g002",
      department: "Chemistry",
      status: "With Registrar",
      plagiarism: 9,
      submissionDate: new Date("2024-11-03"),
      abstract:
        "This research focuses on eco-friendly catalytic systems for sustainable organic synthesis.",
      domain: "Organic Chemistry",
      updatedBy: "sch002",
    },
  ];

  // 7️⃣ Departments
  const departments = [
    { id: "comp-sci", name: "Computer Science", chairman: "Dr. V. Rajaraman" },
    { id: "chem", name: "Chemistry", chairman: "Dr. C.N.R. Rao" },
  ];

  // ======== WRITE TO FIRESTORE ========
  const batch = db.batch();

  scholars.forEach((s) => batch.set(db.collection("scholars").doc(s.id), s));
  guides.forEach((g) => batch.set(db.collection("guides").doc(g.id), g));
  theses.forEach((t) => batch.set(db.collection("theses").doc(t.id), t));
  examiners.forEach((e) => batch.set(db.collection("examiners").doc(e.id), e));
  departments.forEach((d) => batch.set(db.collection("departments").doc(d.id), d));

  batch.set(db.collection("registrar").doc(registrar.id), registrar);
  batch.set(db.collection("vc").doc(vc.id), vc);

  await batch.commit();

  // ======== AUTO-ASSIGN EXAMINERS ========
  const assignments = [];

  for (const thesis of theses) {
    // match specialization keywords
    const match = examiners.find(
      (ex) => thesis.domain.toLowerCase().includes(ex.specialization.toLowerCase())
    );

    if (match) {
      const assignment = {
        thesisId: thesis.id,
        examinerId: match.id,
        assignedBy: "vc",
        assignedOn: admin.firestore.Timestamp.now(),
      };

      await db
        .collection("theses")
        .doc(thesis.id)
        .update({ assignedExaminer: match.name, assignedExaminerId: match.id });

      assignments.push(assignment);
    }
  }

  // Save all assignment records
  if (assignments.length > 0) {
    const assignBatch = db.batch();
    assignments.forEach((a) =>
      assignBatch.set(
        db.collection("examinerAssignments").doc(`${a.thesisId}_${a.examinerId}`),
        a
      )
    );
    await assignBatch.commit();
  }

  // ======== SYSTEM ANALYTICS & LOGGING ========
  await db.collection("systemAnalytics").doc("global").set({
    totalScholars: scholars.length,
    totalGuides: guides.length,
    totalTheses: theses.length,
    totalExaminers: examiners.length,
    totalDepartments: departments.length,
    autoAssignments: assignments.length,
    lastUpdated: admin.firestore.Timestamp.now(),
  });

  await db.collection("activityLogs").add({
    actor: vc.name,
    role: "vc",
    action: "seedDatabase + autoAssignExaminers",
    timestamp: admin.firestore.Timestamp.now(),
    totalAssignments: assignments.length,
  });

  return {
    success: true,
    message: `DU-TTES seeded successfully with ${assignments.length} examiner assignments ✅`,
  };
});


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
