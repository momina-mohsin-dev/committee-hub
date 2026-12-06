const { randomInt } = require("crypto");

// Fisher–Yates shuffle: every possible order is equally likely (a fair draw)
function shuffle(items) {
  const arr = [...items]; // copy, so the original array isn't changed
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1); // random index from 0 to i
    [arr[i], arr[j]] = [arr[j], arr[i]]; // swap the two items
  }
  return arr;
}

module.exports = shuffle;
