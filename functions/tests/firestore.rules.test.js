import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { readFileSync } from "fs";
import { expect } from "chai";

let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "du-ttes-test",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});

after(async () => {
  await testEnv.cleanup();
});

describe("DU-TTES Permissions", () => {
  const roles = ["scholar", "guide", "registrar", "vc"];

  roles.forEach((role) => {
    it(`${role} should have correct Firestore access`, async () => {
      const context = testEnv.authenticatedContext(`uid-${role}`, { role });
      const db = context.firestore();
      const ref = db.collection("theses").doc("t001");

      const canRead = await ref.get().then(() => true).catch(() => false);
      const canWrite = await ref.set({}).then(() => true).catch(() => false);

      // Permission matrix
      const expectRead =
        role === "guide" || role === "registrar" || role === "vc";
      const expectWrite =
        role === "guide" || role === "registrar" || role === "vc";

      expect(canRead).to.equal(expectRead);
      expect(canWrite).to.equal(expectWrite);
    });
  });
});
