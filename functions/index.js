import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

/**
 * 🔰 Callable Function
 * Populates Firestore with base DU-TTES hierarchy
 * Roles: Scholar → Guide → Registrar → VC
 */
export const seedDatabase = functions.https.onCall(async (data, context) => {
  if (!context.auth || context.auth.token.role !== "vc") {
    throw new functions.https.HttpsError(
      "permission-denied",
      "Only the VC (super admin) can run seedDatabase()."
    );
  }

  // 1️⃣ Scholars
  const scholars = [
    {
      id: "sch001",
      name: "Aarav Sharma",
      email: "aarav@du.edu",
      guideId: "g001",
      department: "Computer Science",
      thesisId: "t001",
      status: "Active"
    },
    {
      id: "sch002",
      name: "Diya Menon",
      email: "diya@du.edu",
      guideId: "g002",
      department: "Chemistry",
      thesisId: "t002",
      status: "Active"
    }
  ];

  // 2️⃣ Guides
  const guides = [
    {
      id: "g001",
      name: "Dr. Priya Singh",
      department: "Computer Science",
      scholars: ["sch001"]
    },
    {
      id: "g002",
      name: "Dr. Rohan Iyer",
      department: "Chemistry",
      scholars: ["sch002"]
    }
  ];

  // 3️⃣ Registrar
  const registrar = {
    id: "r001",
    name: "Mr. Rajesh Kumar",
    designation: "Registrar",
    department: "Academic Affairs"
  };

  // 4️⃣ VC
  const vc = {
    id: "v001",
    name: "Prof. Anjali Verma",
    designation: "Vice Chancellor",
    university: "Davangere University"
  };

  // 5️⃣ Theses
  const theses = [
    {
      id: "t001",
      title: "Advanced AI in Agricultural Drone Technology",
      scholarId: "sch001",
      guideId: "g001",
      status: "Submitted",
      plagiarism: 12,
      submissionDate: new Date("2024-10-26"),
      updatedBy: "sch001"
    },
    {
      id: "t002",
      title: "Green Catalysts in Organic Reactions",
      scholarId: "sch002",
      guideId: "g002",
      status: "Under Review",
      plagiarism: 9,
      submissionDate: new Date("2024-11-03"),
      updatedBy: "sch002"
    }
  ];

  // 6️⃣ Examiners
  const examiners = [
    { id: "e001", name: "Dr. Kavita Rao", specialization: "AI" },
    { id: "e002", name: "Dr. Sanjay Menon", specialization: "Organic Chemistry" }
  ];

  // 7️⃣ Departments
  const departments = [
    { id: "comp-sci", name: "Computer Science", chairman: "Dr. V. Rajaraman" },
    { id: "chem", name: "Chemistry", chairman: "Dr. C.N.R. Rao" }
  ];

  // --- Write all documents atomically ---
  const batch = db.batch();

  scholars.forEach((s) =>
    batch.set(db.collection("scholars").doc(s.id), s)
  );
  guides.forEach((g) =>
    batch.set(db.collection("guides").doc(g.id), g)
  );
  theses.forEach((t) =>
    batch.set(db.collection("theses").doc(t.id), t)
  );
  examiners.forEach((e) =>
    batch.set(db.collection("examiners").doc(e.id), e)
  );
  departments.forEach((d) =>
    batch.set(db.collection("departments").doc(d.id), d)
  );

  batch.set(db.collection("registrar").doc(registrar.id), registrar);
  batch.set(db.collection("vc").doc(vc.id), vc);

  await batch.commit();

  // Initialize analytics
  await db.collection("systemAnalytics").doc("global").set({
    totalScholars: scholars.length,
    totalGuides: guides.length,
    totalTheses: theses.length,
    totalExaminers: examiners.length,
    totalDepartments: departments.length,
    lastUpdated: admin.firestore.Timestamp.now()
  });

  // Log seeding event
  await db.collection("activityLogs").add({
    actor: vc.name,
    role: "vc",
    action: "seedDatabase",
    timestamp: admin.firestore.Timestamp.now()
  });

  return { success: true, message: "DU-TTES base data seeded successfully 🚀" };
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
