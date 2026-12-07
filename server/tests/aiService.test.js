const test = require("node:test");
const assert = require("node:assert/strict");
const { generateReminder } = require("../services/aiService");

const details = {
  memberName: "Ali",
  amount: 5000,
  startDate: "2027-01-15",
  cycle: 3,
  committeeName: "Family Committee",
  tone: "polite",
};

test("falls back to a template when there is no API key", async () => {
  delete process.env.GEMINI_API_KEY; // make sure no key is set for this test

  const result = await generateReminder({ ...details, language: "english" });

  assert.equal(result.source, "template");
  assert.match(result.message, /Ali/);
  assert.match(result.message, /Rs\. 5,000/);
  assert.match(result.message, /March 2027/); // cycle 3 of a January start
});

test("Roman Urdu template is used when requested", async () => {
  delete process.env.GEMINI_API_KEY;
  const result = await generateReminder({ ...details, language: "roman" });
  assert.match(result.message, /qist/);
});
