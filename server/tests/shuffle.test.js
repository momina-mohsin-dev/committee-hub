const test = require("node:test");
const assert = require("node:assert/strict");
const shuffle = require("../utils/shuffle");

test("keeps exactly the same items", () => {
  const items = ["Ahmed", "Sara", "Bilal", "Hina"];
  const result = shuffle(items);
  assert.equal(result.length, items.length);
  assert.deepEqual([...result].sort(), [...items].sort()); // same names, maybe different order
});

test("does not change the original array", () => {
  const items = [1, 2, 3, 4, 5];
  shuffle(items);
  assert.deepEqual(items, [1, 2, 3, 4, 5]);
});

test("every order is roughly equally likely (fairness)", () => {
  // 3 items have 6 possible orders. Shuffle 6000 times:
  // a fair shuffle gives each order about 1000 times.
  const counts = {};
  for (let i = 0; i < 6000; i++) {
    const key = shuffle([1, 2, 3]).join("");
    counts[key] = (counts[key] || 0) + 1;
  }
  assert.equal(Object.keys(counts).length, 6); // all 6 orders appeared
  for (const count of Object.values(counts)) {
    assert.ok(
      count > 800 && count < 1200,
      `an order appeared ${count} times, expected about 1000`,
    );
  }
});
