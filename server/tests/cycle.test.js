const test = require("node:test");
const assert = require("node:assert/strict");
const getCurrentCycle = require("../utils/cycle");

test("returns 0 before the committee starts", () => {
  assert.equal(getCurrentCycle("2027-01-15", 10, new Date("2026-12-20")), 0);
});

test("returns 1 in the start month", () => {
  assert.equal(getCurrentCycle("2027-01-15", 10, new Date("2027-01-25")), 1);
});

test("returns 3 two months after the start", () => {
  assert.equal(getCurrentCycle("2027-01-15", 10, new Date("2027-03-20")), 3);
});

test("counts correctly across a new year", () => {
  // Nov 2026 → Feb 2027 = Nov, Dec, Jan, Feb = month 4
  assert.equal(getCurrentCycle("2026-11-15", 10, new Date("2027-02-15")), 4);
});

test("never goes past the last month", () => {
  // 3-member committee, checked 2 years later → still month 3
  assert.equal(getCurrentCycle("2027-01-15", 3, new Date("2029-01-15")), 3);
});
