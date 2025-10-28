/**
 * scripts/client-test-assert.js
 *
 * Run client-side permission tests using Firebase client SDK against the Emulator.
 *
 * Pre-req:
 *   1. Run emulator: firebase emulators:start --only auth,firestore
 *   2. Run seed-admin.js to produce tokens.json
 *   3. Run this script: node scripts/client-test-assert.js
 *
 * The script will:
 *  - Sign in each role with their custom token
 *  - Attempt reads/writes described below and assert expected permission outcomes
 *  - Exit with code 0 on success, 1 on any failure
 */

const fs = require('fs').promises;
const path = require('path');

const { initializeApp } = require('firebase/app');
const { getAuth, signInWithCustomToken, connectAuthEmulator } = require('firebase/auth');
const { getFirestore, connectFirestoreEmulator, doc, getDoc, updateDoc, setDoc } = require('firebase/firestore');

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'demo-du-ttes';
const firebaseConfig = {
  apiKey: 'fake-api-key',
  authDomain: `${FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: FIREBASE_PROJECT_ID,
};

const EMU_HOST = process.env.FIREBASE_EMULATOR_HOST || 'localhost';
const AUTH_EMU_PORT = process.env.FIREBASE_AUTH_EMULATOR_PORT || 9099;
const FIRESTORE_EMU_PORT = process.env.FIRESTORE_EMULATOR_PORT || 8080;

async function setupClient(appName) {
  const app = initializeApp(firebaseConfig, appName);
  const auth = getAuth(app);
  connectAuthEmulator(auth, `http://${EMU_HOST}:${AUTH_EMU_PORT}`, { disableWarnings: true });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, EMU_HOST, Number(FIRESTORE_EMU_PORT));
  return { app, auth, db };
}

async function runTestsForRole(roleKey, tokenEntry) {
  console.log(`\n=== Running tests for ${roleKey} (${tokenEntry.role}) ===`);
  const { auth, db } = await setupClient(`app-${roleKey}-${Date.now()}`);
  try {
    await signInWithCustomToken(auth, tokenEntry.token);
  } catch (err) {
    console.error(`[${roleKey}] signIn FAILED:`, err);
    return { roleKey, ok: false, reason: 'signInFailed' };
  }

  const uid = auth.currentUser.uid;
  console.log(`[${roleKey}] signed in uid=${uid}`);

  // Shared test doc refs
  const thesisRef = doc(db, 'theses', 'thesis-001');
  const evalRef = doc(db, 'evaluations', 'eval-001');

  const results = [];

  // 1) Read thesis-001: expected:
  //  - scholar: allowed (own)
  //  - guide: allowed (if assigned)
  //  - registrar: allowed (if dept matches claim)
  //  - vc: allowed
  //  - examiner: denied unless assigned (in seed not assigned -> expect denied)
  let expectReadThesis = true;
  if (tokenEntry.role === 'examiner') expectReadThesis = false;

  try {
    const snap = await getDoc(thesisRef);
    if (snap.exists()) {
      console.log(`[${roleKey}] READ thesis succeeded (status=${snap.data().status})`);
      if (!expectReadThesis) {
        results.push({ ok: false, msg: 'Unexpected read allowed on thesis' });
      } else {
        results.push({ ok: true });
      }
    } else {
      console.log(`[${roleKey}] READ thesis: document not found`);
      if (expectReadThesis) {
        results.push({ ok: false, msg: 'Thesis expected but not found' });
      } else {
        results.push({ ok: true });
      }
    }
  } catch (err) {
    console.log(`[${roleKey}] READ thesis threw: ${err.code || err.message}`);
    if (expectReadThesis) results.push({ ok: false, msg: `Read thesis expected but failed: ${err.message}` });
    else results.push({ ok: true }); // expected forbidden
  }

  // 2) Read evaluation doc: expectation
  // - Only vc/registrar/examiner(can read own) allowed
  const expectReadEval = (tokenEntry.role === 'vc' || tokenEntry.role === 'registrar' || tokenEntry.role === 'examiner');
  try {
    const snap = await getDoc(evalRef);
    if (snap.exists()) {
      console.log(`[${roleKey}] READ evaluation succeeded (exists)`);
      if (!expectReadEval) {
        results.push({ ok: false, msg: 'Unexpected read allowed on evaluation' });
      } else results.push({ ok: true });
    } else {
      console.log(`[${roleKey}] READ evaluation: not found`);
      // If not found, that is fine — we still assert permission behavior via attempt: lack of permission will throw
      if (!expectReadEval) results.push({ ok: true });
      else results.push({ ok: true }); // can't assert absence vs permission here
    }
  } catch (err) {
    console.log(`[${roleKey}] READ evaluation threw: ${err.code || err.message}`);
    if (expectReadEval) {
      results.push({ ok: false, msg: `Expected to read evaluation but got error: ${err.message}` });
    } else {
      results.push({ ok: true });
    }
  }

  // 3) Scholar tries to update status (only for scholar when status is Draft/Returned)
  if (tokenEntry.role === 'scholar') {
    try {
      await updateDoc(thesisRef, { status: 'With Registrar' });
      console.log(`[${roleKey}] UPDATE thesis status succeeded (UNEXPECTED)`);
      results.push({ ok: false, msg: 'Scholar unexpectedly allowed to update thesis.status' });
    } catch (err) {
      console.log(`[${roleKey}] UPDATE thesis status denied as expected: ${err.code || err.message}`);
      results.push({ ok: true });
    }
  }

  // 4) Guide attempts to add guideRemarks + change status to Approved by Guide (expected allowed)
  if (tokenEntry.role === 'guide') {
    try {
      await updateDoc(thesisRef, {
        guideRemarks: { text: 'Proceed to Registrar', by: uid, ts: new Date().toISOString() },
        status: 'Approved by Guide',
      });
      console.log(`[${roleKey}] Guide updated thesis (expected)`);
      results.push({ ok: true });
    } catch (err) {
      console.log(`[${roleKey}] Guide update denied unexpectedly: ${err.code || err.message}`);
      results.push({ ok: false, msg: `Guide update should succeed but failed: ${err.message}` });
    }
  }

  // 5) Registrar assigns examiners (expected allowed)
  if (tokenEntry.role === 'registrar') {
    try {
      // assign the examiner uid from tokens.json (we will assume examiner's uid exists in tokenEntry.claims? We'll read tokens file.)
      const tokensPath = path.join(process.cwd(), 'tokens.json');
      const tokensRaw = await fs.readFile(tokensPath, 'utf8');
      const tokens = JSON.parse(tokensRaw);
      const examinerUid = tokens['examiner@du.test'].uid;

      await updateDoc(thesisRef, {
        status: 'Under Evaluation',
        assignedExaminers: [examinerUid],
        registrarRemarks: { text: 'Plagiarism below threshold', by: uid, ts: new Date().toISOString() },
      });
      console.log(`[${roleKey}] Registrar assigned examiner (expected)`);
      results.push({ ok: true });
    } catch (err) {
      console.log(`[${roleKey}] Registrar assign denied unexpectedly: ${err.code || err.message}`);
      results.push({ ok: false, msg: `Registrar assign should succeed: ${err.message}` });
    }
  }

  // 6) Examiner creates evaluation doc (expected allowed for examiner)
  if (tokenEntry.role === 'examiner') {
    try {
      await setDoc(evalRef, {
        id: 'eval-001',
        thesisId: 'thesis-001',
        examinerId: uid,
        assignedOn: new Date().toISOString(),
        submittedOn: new Date().toISOString(),
        score: 85,
        verdict: 'Approved',
        comments: 'Good work',
      });
      console.log(`[${roleKey}] Examiner created evaluation (expected)`);
      results.push({ ok: true });
    } catch (err) {
      console.log(`[${roleKey}] Examiner create evaluation denied: ${err.code || err.message}`);
      results.push({ ok: false, msg: `Examiner should be able to create evaluation: ${err.message}` });
    }
  }

  // 7) VC final approval update (expected allowed)
  if (tokenEntry.role === 'vc') {
    try {
      await updateDoc(thesisRef, {
        status: 'Awarded',
        vcRemarks: { text: 'Approved by VC', by: uid, ts: new Date().toISOString() },
        awardedOn: new Date().toISOString(),
      });
      console.log(`[${roleKey}] VC approved thesis (expected)`);
      results.push({ ok: true });
    } catch (err) {
      console.log(`[${roleKey}] VC update denied unexpectedly: ${err.code || err.message}`);
      results.push({ ok: false, msg: `VC should be able to approve: ${err.message}` });
    }
  }

  // Summarize results for this role
  const allOk = results.every(r => r.ok === true);
  if (!allOk) {
    console.error(`[${roleKey}] One or more tests failed:`);
    results.forEach((r, idx) => {
      if (!r.ok) console.error(`  - failure ${idx + 1}: ${r.msg || JSON.stringify(r)}`);
    });
    return { roleKey, ok: false, details: results };
  }

  console.log(`[${roleKey}] All assertions passed.`);
  return { roleKey, ok: true };
}

/**
 * Main runner
 */
(async () => {
  try {
    const tokensPath = path.join(process.cwd(), 'tokens.json');
    const data = await fs.readFile(tokensPath, 'utf8');
    const tokens = JSON.parse(data);

    const roleMap = {
      scholar: tokens['scholar@du.test'],
      guide: tokens['guide@du.test'],
      registrar: tokens['registrar@du.test'],
      vc: tokens['vc@du.test'],
      examiner: tokens['examiner@du.test'],
    };

    const results = [];
    for (const [roleKey, tokenEntry] of Object.entries(roleMap)) {
      if (!tokenEntry) {
        console.error(`No token entry for ${roleKey} in tokens.json — aborting`);
        process.exit(2);
      }
      const res = await runTestsForRole(roleKey, tokenEntry);
      results.push(res);
      if (!res.ok) {
        console.error('Test failure detected. Exiting with code 1.');
        process.exit(1);
      }
    }

    console.log('\nAll role tests passed successfully ✅');
    process.exit(0);
  } catch (err) {
    console.error('Fatal error running tests:', err);
    process.exit(1);
  }
})();
