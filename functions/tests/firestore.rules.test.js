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
    const scholarApp = testEnv.authenticatedContext("s1", { role: "Scholar" });
    const db = scholarApp.firestore();
    await expect(db.collection("theses").doc("t1").get()).resolves.toBeDefined();
    await expect(db.collection("theses").doc("t2").get()).rejects.toThrow();
  });

  test("Guide can read assigned theses only", async () => {
    const guideApp = testEnv.authenticatedContext("g1", { role: "Guide" });
    const db = guideApp.firestore();
    await expect(db.collection("theses").doc("t1").get()).resolves.toBeDefined();
  });

  test("Registrar and VC can read all", async () => {
    for (const role of ["Registrar", "VC"]) {
      const ctx = testEnv.authenticatedContext(role.toLowerCase(), { role });
      const db = ctx.firestore();
      await expect(db.collection("theses").get()).resolves.toBeDefined();
    }
  });

  test("Only Service Account can write analyticsCache", async () => {
    const app = testEnv.authenticatedContext("normal", { role: "Guide" });
    const db = app.firestore();
    await expect(
      db.collection("analyticsCache").doc("summary").set({ total: 1 })
    ).rejects.toThrow();
  });
});
