
/**
 * Client test: using firebase client SDK to sign in with customToken and perform reads
 * - simulate scholar, guide, registrar, vc
 *
 * Usage:
 * 1) Start emulator
 * 2) Run seed-admin.js -> copy tokens printed
 * 3) Put tokens into CLIENT_TOKENS in this file or pass via env
 * 4) node scripts/client-test.js
 */

const { initializeApp } = require('firebase/app');
const { getAuth, signInWithCustomToken } = require('firebase/auth');
const { getFirestore, doc, getDoc, updateDoc, setDoc } = require('firebase/firestore');

// This is a workaround for the fact that the client test script is not running in a browser
global.fetch = require('node-fetch');


const firebaseConfig = {
  apiKey: "fake", authDomain: "demo-du-ttes.firebaseapp.com", projectId: "demo-du-ttes"
};

async function runClientTest(customToken, roleName) {
  const app = initializeApp(firebaseConfig, `app-${roleName}-${Date.now()}`);
  const auth = getAuth(app);
  const db = getFirestore(app);
  
  // Point client SDK to emulator
  const authEmulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || "localhost:9099";
  const firestoreEmulatorHost = process.env.FIRESTORE_EMULATOR_HOST || "localhost:8080";
  
  auth.useEmulator && auth.useEmulator(`http://${authEmulatorHost}`);
  db.useEmulator && db.useEmulator(firestoreEmulatorHost.split(':')[0], parseInt(firestoreEmulatorHost.split(':')[1]));

  console.log(`\n----- [${roleName.toUpperCase()}] -----`);
  console.log(`[${roleName}] Signing in...`);
  await signInWithCustomToken(auth, customToken);
  const user = auth.currentUser;
  console.log(`[${roleName}] UID:`, user.uid);

  // Attempt to read thesis
  const tRef = doc(db, 'theses', 'thesis-001');
  try {
    const tSnap = await getDoc(tRef);
    if (tSnap.exists()) {
      console.log(`[${roleName}] READ thesis 'thesis-001' SUCCESS. Status=${tSnap.data().status}`);
    } else {
      console.log(`[${roleName}] READ thesis 'thesis-001': Not found`);
    }
  } catch (err) {
    console.error(`[${roleName}] READ thesis 'thesis-001' ERROR:`, err.message);
  }

  // Attempt to read evaluations
  // First, create a dummy one as VC to test against
  if (roleName === 'vc') {
      const eRefAdmin = doc(db, 'evaluations', 'eval-demo');
      await setDoc(eRefAdmin, { examinerId: 'examiner-uid-placeholder', thesisId: 'thesis-001' });
  }

  const eRef = doc(db, 'evaluations', 'eval-demo');
  try {
    const eSnap = await getDoc(eRef);
    if (eSnap.exists()) {
      console.log(`[${roleName}] READ evaluation 'eval-demo' SUCCESS.`);
    } else {
      // This can happen due to rules, not just non-existence.
      console.log(`[${roleName}] READ evaluation 'eval-demo': Not found or permission denied.`);
    }
  } catch (err) {
    console.error(`[${roleName}] READ evaluation 'eval-demo' ERROR:`, err.message);
  }

  // Scholar tries to update sensitive field -> should be denied
  if (roleName === 'scholar') {
    try {
      await updateDoc(tRef, { status: 'With Registrar' });
      console.log(`[${roleName}] WRITE thesis status SUCCESS (UNEXPECTED)`);
    } catch (err) {
      console.log(`[${roleName}] WRITE thesis status DENIED as expected.`);
    }
  }

  // Guide tries to update guideRemarks
  if (roleName === 'guide') {
    try {
      await updateDoc(tRef, { guideRemarks: { text: 'Proceed', by: user.uid, ts: new Date().toISOString() }, status: 'Approved by Guide' });
      console.log(`[${roleName}] WRITE guideRemarks and status SUCCESS (Expected)`);
    } catch (err) {
      console.log(`[${roleName}] WRITE guide update FAILED:`, err.message);
    }
  }

  // Registrar attempts to assign examiner
  if (roleName === 'registrar') {
    try {
      await updateDoc(tRef, { status: 'Under Evaluation', assignedExaminers: [/* examiner uid needed */] });
      console.log(`[${roleName}] WRITE thesis status by registrar SUCCESS (Expected)`);
    } catch (err) {
      console.log(`[${roleName}] WRITE registrar update FAILED:`, err.message);
    }
  }

  // VC attempt to approve
  if (roleName === 'vc') {
    try {
      await updateDoc(tRef, { status: 'Awarded', vcRemarks: { text: 'Approved', by: user.uid, ts: new Date().toISOString() }, awardedOn: new Date().toISOString() });
      console.log(`[${roleName}] WRITE VC approval SUCCESS (Expected)`);
    } catch (err) {
      console.log(`[${roleName}] WRITE VC update FAILED:`, err.message);
    }
  }
}

(async () => {
  // PROVIDE TOKENS: replace with tokens printed by seed-admin.js or pass via ENV
  const CLIENT_TOKENS = {
    scholar: process.env.SCHOLAR_TOKEN,
    guide: process.env.GUIDE_TOKEN,
    registrar: process.env.REGISTRAR_TOKEN,
    vc: process.env.VC_TOKEN,
    examiner: process.env.EXAMINER_TOKEN
  };
  
  let hasAllTokens = true;
  for (const [roleName, token] of Object.entries(CLIENT_TOKENS)) {
    if (!token) {
      console.warn(`Token for ${roleName} missing. Set env var ${roleName.toUpperCase()}_TOKEN or paste into the script.`);
      hasAllTokens = false;
    }
  }

  if (!hasAllTokens) {
    console.error("\nSome tokens are missing. Aborting test.");
    return;
  }

  for (const [roleName, token] of Object.entries(CLIENT_TOKENS)) {
    await runClientTest(token, roleName);
  }
  
  // Explicitly exit the process
  process.exit(0);

})();
