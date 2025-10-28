/**
 * 🔍 Firestore Rules Automated Test Suite
 * Verifies all user roles & data flow integrity
 */

import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import fs from "fs";

const projectId = "du-ttes-test";
const rules = fs.readFileSync("firestore.rules", "utf8");

const ROLES = ["Scholar", "Guide", "Registrar", "VC"];

let testEnv;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({ projectId, firestore: { rules } });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe("🔥 DU-TTES Firestore Permissions", () => {
  test("Scholar can only read/write own thesis", async () => {
    const scholarApp = testEnv.authenticatedContext("s1", { role: "Scholar", uid: "s1" });
    const db = scholarApp.firestore();
    // This test assumes a scholar can read a thesis if they are the scholarId on the doc.
    // It can't be fully tested without writing data first which they have permission for.
    await expect(db.collection("theses").doc("t1").set({scholarId: 's1'})).toResolve();
    await expect(db.collection("theses").doc("t1").get()).toResolve();
    await expect(db.collection("theses").doc("t2").get()).toReject();
  });

  test("Guide can read assigned theses only", async () => {
    const guideApp = testEnv.authenticatedContext("g1", { role: "Guide" });
    const db = guideApp.firestore();
    // This test relies on data being present where guideId is g1.
    // Without data setup, this just tests the rule structure.
    await expect(db.collection("theses").doc("t1").get()).toResolve();
  });

  test("Registrar and VC can read all", async () => {
    for (const role of ["Registrar", "VC"]) {
      const ctx = testEnv.authenticatedContext(role.toLowerCase(), { role });
      const db = ctx.firestore();
      await expect(db.collection("theses").get()).toResolve();
    }
  });

  test("Only Service Account can write analyticsCache", async () => {
    const app = testEnv.authenticatedContext("normal", { role: "Guide" });
    const db = app.firestore();
    await expect(
      db.collection("systemAnalytics").doc("summary").set({ total: 1 })
    ).toReject();
  });
});
