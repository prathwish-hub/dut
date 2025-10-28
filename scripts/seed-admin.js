/**
 * scripts/seed-admin.js
 *
 * - Run this with Node using the Firebase Admin SDK connected to the Emulator
 * - Creates users (scholar, guide, registrar, vc, examiner)
 * - Writes minimal user docs to /users
 * - Creates a sample thesis /theses/thesis-001
 * - Generates customTokens for each user and writes tokens.json
 *
 * Usage:
 *   NODE_OPTIONS=--unhandled-rejections=strict node scripts/seed-admin.js
 *
 * IMPORTANT:
 * - Ensure the emulator is running: `firebase emulators:start --only auth,firestore`
 * - Set FIREBASE_PROJECT_ID to the emulator projectId if needed.
 */

const admin = require('firebase-admin');
const fs = require('fs').promises;
const path = require('path');

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'demo-du-ttes';
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: PROJECT_ID });

admin.initializeApp({
  projectId: PROJECT_ID,
});

const auth = admin.auth();
const db = admin.firestore();

async function makeUser(email, displayName, role, extraClaims = {}) {
  const u = await auth.createUser({ email, displayName, password: 'pass1234' });
  const claims = Object.assign({ role }, extraClaims);
  await auth.setCustomUserClaims(u.uid, claims);
  return { uid: u.uid, email, displayName, claims };
}

async function main() {
  console.log('Seeding emulator data...');

  // Create users
  const scholar = await makeUser('scholar@du.test', 'Aarav Scholar', 'scholar');
  const guide = await makeUser('guide@du.test', 'Dr. Priya Singh', 'guide');
  const registrar = await makeUser('registrar@du.test', 'Mr. Rajesh', 'registrar', { departments: ['Computer Science'] });
  const vc = await makeUser('vc@du.test', 'Prof. Anjali', 'vc');
  const examiner = await makeUser('examiner@du.test', 'Dr. Asha', 'examiner');

  console.log('Users created:', { scholar: scholar.uid, guide: guide.uid, registrar: registrar.uid, vc: vc.uid, examiner: examiner.uid });

  // Write user documents (minimal)
  const users = [
    { uid: scholar.uid, role: 'scholar', name: scholar.displayName, department: 'Computer Science', isVerified: true, guideId: guide.uid, prn: 'PRN001', joinedYear: 2023 },
    { uid: guide.uid, role: 'guide', name: guide.displayName, department: 'Computer Science', isVerified: true },
    { uid: registrar.uid, role: 'registrar', name: registrar.displayName, departments: ['Computer Science'] },
    { uid: vc.uid, role: 'vc', name: vc.displayName },
    { uid: examiner.uid, role: 'examiner', name: examiner.displayName, department: 'Computer Science' },
  ];

  for (const u of users) {
    await db.collection('users').doc(u.uid).set(u);
  }

  // Create a sample thesis by scholar
  const thesisRef = db.collection('theses').doc('thesis-001');
  await thesisRef.set({
    id: 'thesis-001',
    title: 'AI in Agricultural Drone Technology',
    abstract: 'Abstract text...',
    department: 'Computer Science',
    scholarId: scholar.uid,
    guideId: guide.uid,
    status: 'Submitted', // initial state
    submissionDate: admin.firestore.FieldValue.serverTimestamp(),
    files: [],
  });

  // Generate custom tokens for client-side tests and write them to tokens.json
  const tokens = {};
  for (const u of [scholar, guide, registrar, vc, examiner]) {
    const customToken = await auth.createCustomToken(u.uid, { ...u.claims });
    tokens[u.email] = { uid: u.uid, token: customToken, role: u.claims.role, claims: u.claims };
  }

  const outPath = path.join(process.cwd(), 'tokens.json');
  await fs.writeFile(outPath, JSON.stringify(tokens, null, 2));
  console.log(`Tokens written to ${outPath}`);
  console.log('Seeding complete.');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
