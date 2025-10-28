import { assertSucceeds, assertFails, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { readFileSync } from 'fs';


const PROJECT_ID = "du-ttes-test";

const setupEnv = async () => {
  const testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync("../firestore.rules", "utf8"),
    },
  });
  return testEnv;
};

const getAuthContext = (testEnv, uid, role) => {
  return testEnv.authenticatedContext(uid, { role });
};


describe("DU-TTES Role-Based Firestore Access", function() {
  this.timeout(10000);
  let testEnv;

  before(async () => {
    testEnv = await setupEnv();
  });

  after(async () => {
    await testEnv.cleanup();
  });

  describe("Scholar Role", () => {
    const db = getAuthContext(testEnv, "scholar1", "scholar").firestore();
    it("Can create their own thesis", async () => {
      await assertSucceeds(
        db.collection("theses").doc("scholar1_thesis").set({ scholarId: "scholar1", title: "My Thesis" })
      );
    });
    it("Cannot create a thesis for another scholar", async () => {
       await assertFails(
        db.collection("theses").doc("another_thesis").set({ scholarId: "scholar2", title: "Another Thesis" })
      );
    });
     it("Cannot read another scholar's thesis", async () => {
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await context.firestore().collection("theses").doc("scholar2_thesis").set({ scholarId: "scholar2" });
      });
      await assertFails(db.collection("theses").doc("scholar2_thesis").get());
    });
    it("Cannot read the list of examiners", async () => {
        await assertFails(db.collection("examiners").get());
    });
  });

  describe("Guide Role", () => {
    const db = getAuthContext(testEnv, "guide1", "guide").firestore();
    before(async () => {
       await testEnv.withSecurityRulesDisabled(async (context) => {
        await context.firestore().collection("theses").doc("guide1_thesis").set({ guideId: "guide1" });
        await context.firestore().collection("theses").doc("other_thesis").set({ guideId: "guide2" });
      });
    });
    it("Can read theses they are assigned to", async () => {
      await assertSucceeds(db.collection("theses").doc("guide1_thesis").get());
    });
     it("Cannot read theses they are not assigned to", async () => {
      await assertFails(db.collection("theses").doc("other_thesis").get());
    });
    it("Cannot create a new thesis", async () => {
        await assertFails(db.collection("theses").add({ title: "New Thesis"}));
    });
  });

  describe("Registrar Role", () => {
    const db = getAuthContext(testEnv, "registrar1", "registrar").firestore();
    it("Can create a scholar profile", async () => {
      await assertSucceeds(db.collection("scholars").doc("new_scholar").set({ name: "New Scholar"}));
    });
     it("Can read any thesis", async () => {
      await assertSucceeds(db.collection("theses").doc("guide1_thesis").get());
    });
  });

  describe("VC Role", () => {
    const db = getAuthContext(testEnv, "vc1", "vc").firestore();
     it("Can read any data (e.g., scholars)", async () => {
      await assertSucceeds(db.collection("scholars").doc("new_scholar").get());
    });
    it("Can delete any thesis", async () => {
        await assertSucceeds(db.collection("theses").doc("guide1_thesis").delete());
    });
  });
});
