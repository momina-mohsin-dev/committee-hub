// Returns the current month (cycle) of a committee:
//   0  = not started yet
//   1  = first month, 2 = second month ...
//   never more than totalMembers (the last month)
function getCurrentCycle(startDate, totalMembers, today = new Date()) {
  const start = new Date(startDate);
  const monthsPassed =
    (today.getFullYear() - start.getFullYear()) * 12 +
    (today.getMonth() - start.getMonth());

  const cycle = monthsPassed + 1;
  if (cycle < 1) return 0; // start date is in the future
  return Math.min(cycle, totalMembers); // stop at the last month
}

module.exports = getCurrentCycle;
