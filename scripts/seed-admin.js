
/**
 * Seed script (runs with Admin SDK against emulator)
 * - creates 4 users (scholar, guide, registrar, vc, examiner)
 * - sets custom claims for role and departments (for registrar)
 * - creates one thesis by scholar
 * - prints customTokens to console for client simulation
 */

const admin = require('firebase-admin');
admin.initializeApp({
  projectId: "demo-du-ttes", // must match emulator project id
});

const auth = admin.auth();
const db = admin.firestore();

async function createUser(email, displayName, role, extraClaims = {}) {
  const u = await auth.createUser({ email, displayName, password: "pass1234" });
  const claims = Object.assign({ role }, extraClaims);
  await auth.setCustomUserClaims(u.uid, claims);
  return { uid: u.uid, email, displayName, claims };
}

async function main() {
  console.log("Seeding users...");
  const scholar = await createUser("scholar@du.test","Aarav Scholar","scholar");
  const guide = await createUser("guide@du.test","Dr. Priya Singh","guide");
  const registrar = await createUser("registrar@du.test","Mr. Rajesh","registrar", { departments: ["Computer Science"] });
  const vc = await createUser("vc@du.test","Prof. Anjali","vc");
  const examiner = await createUser("examiner@du.test","Dr. Asha","examiner");

  console.log({ scholar, guide, registrar, vc, examiner });

  // Create user docs
  const userDocs = [
    { uid: scholar.uid, role: 'scholar', name: scholar.displayName, department: 'Computer Science', isVerified: true, guideId: guide.uid, prn: 'PRN001' },
    { uid: guide.uid, role: 'guide', name: guide.displayName, department: 'Computer Science', isVerified: true },
    { uid: registrar.uid, role: 'registrar', name: registrar.displayName, departments: ['Computer Science'] },
    { uid: vc.uid, role: 'vc', name: vc.displayName },
    { uid: examiner.uid, role: 'examiner', name: examiner.displayName, department: 'Computer Science' }
  ];
  for (const u of userDocs) {
    await db.collection('users').doc(u.uid).set(u);
  }

  // Create a thesis by scholar
  const thesisRef = db.collection('theses').doc('thesis-001');
  await thesisRef.set({
    id: 'thesis-001',
    title: 'AI in Agricultural Drone Technology',
    abstract: 'Abstract text...',
    department: 'Computer Science',
    scholarId: scholar.uid,
    guideId: guide.uid,
    status: 'Submitted',
    submissionDate: admin.firestore.FieldValue.serverTimestamp(),
    files: [],
  });

  console.log("Seed complete. Generating custom tokens for client tests...");

  // Generate custom tokens for client sign-in (used by client test)
  const tokens = {};
  for (const who of [scholar, guide, registrar, vc, examiner]) {
    const userRecord = await auth.getUser(who.uid);
    const ct = await auth.createCustomToken(who.uid, { ...userRecord.customClaims });
    tokens[who.email] = ct;
  }

  console.log("CUSTOM_TOKENS (use them in client test):");
  console.log(JSON.stringify(tokens, null, 2));
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
