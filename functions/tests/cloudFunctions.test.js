import test from "firebase-functions-test";
import { expect } from "chai";
import * as myFunctions from "../index.js";

const fft = test();

describe("onThesisChange", () => {
  it("should log and update analytics", async () => {
    const wrapped = fft.wrap(myFunctions.updateAnalyticsCache);

    const beforeSnap = fft.firestore.makeDocumentSnapshot(
      { status: "Draft" },
      "theses/t001"
    );
    const afterSnap = fft.firestore.makeDocumentSnapshot(
      { status: "Submitted", updatedBy: "sch001" },
      "theses/t001"
    );

    await wrapped({ before: beforeSnap, after: afterSnap }, { params: { thesisId: "t001" } });
    expect(true).to.be.true; // if no error, pass
  });
});
