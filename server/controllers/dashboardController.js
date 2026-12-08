const Member = require("../models/Member");
const Payment = require("../models/Payment");
const Payout = require("../models/Payout");
const getCurrentCycle = require("../utils/cycle");
const { getOwnedCommittee, httpError } = require("./committeeController");

// The calendar month a cycle belongs to (cycle 1 = the start month)
const cycleMonth = (startDate, cycle) => {
  const d = new Date(startDate);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + cycle - 1, 1));
};

// GET /api/committees/:id/dashboard        → the month we're working on
// GET /api/committees/:id/dashboard?cycle=2 → any specific month
exports.getDashboard = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);
  const total = committee.totalMembers;

  // Run both queries at the same time
  const [members, payouts] = await Promise.all([
    Member.find({ committee: committee._id }).sort({
      payoutPosition: 1,
      createdAt: 1,
    }),
    Payout.find({ committee: committee._id }).sort({ cycle: 1 }),
  ]);

  const calendarCycle = getCurrentCycle(committee.startDate, total); // month by date
  const payoutsDone = payouts.length;

  // Default: the next month that still needs a payout
  let cycle = Math.min(payoutsDone + 1, total);
  if (req.query.cycle !== undefined) {
    cycle = Number(req.query.cycle);
    if (!Number.isInteger(cycle) || cycle < 1 || cycle > total) {
      throw httpError(400, `Month must be between 1 and ${total}`);
    }
  }

  // Payments for this month, stored in a Map for quick lookup by member id
  const payments = await Payment.find({ committee: committee._id, cycle });
  const paymentByMember = new Map(payments.map((p) => [String(p.member), p]));

  // A payment is "late" if its month has already ended
  const monthIsOver = new Date() >= cycleMonth(committee.startDate, cycle + 1);

  const memberList = members.map((m) => {
    const payment = paymentByMember.get(String(m._id));
    let status = "pending";
    if (payment) status = "paid";
    else if (monthIsOver) status = "late";
    return {
      id: m._id,
      name: m.name,
      phone: m.phone,
      payoutPosition: m.payoutPosition,
      status,
      paymentId: payment ? payment._id : null,
      paidAt: payment ? payment.paidAt : null,
    };
  });

  const receiver = members.find((m) => m.payoutPosition === cycle);
  const payout = payouts.find((p) => p.cycle === cycle);
  const pot = committee.amountPerMember * total;
  const collected = payments.reduce((sum, p) => sum + p.amount, 0);

  let stage = "active";
  if (committee.status === "completed") stage = "completed";
  else if (calendarCycle === 0) stage = "not_started";

  res.json({
    committee: {
      id: committee._id,
      name: committee.name,
      amountPerMember: committee.amountPerMember,
      totalMembers: total,
      startDate: committee.startDate,
      payoutMode: committee.payoutMode,
      status: committee.status,
    },
    stage,
    calendarCycle,
    payoutsDone,
    cycle,
    month: cycleMonth(committee.startDate, cycle),
    pot,
    receiver: receiver ? { id: receiver._id, name: receiver.name } : null,
    payout: payout
      ? { amount: payout.amount, paidOutAt: payout.paidOutAt }
      : null,
    summary: {
      membersAdded: members.length,
      paidCount: payments.length,
      pendingCount: total - payments.length,
      lateCount: memberList.filter((m) => m.status === "late").length,
      collected,
      remaining: pot - collected,
      canPayout:
        !payout &&
        cycle === payoutsDone + 1 &&
        members.length === total &&
        Boolean(receiver) &&
        payments.length === total,
    },
    members: memberList,
  });
};

// GET /api/committees/:id/history  → every month at a glance
exports.getHistory = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);

  // Only 3 queries in total, however many months there are
  const [members, payments, payouts] = await Promise.all([
    Member.find({ committee: committee._id }),
    Payment.find({ committee: committee._id }).sort({ paidAt: 1 }),
    Payout.find({ committee: committee._id }),
  ]);

  const nameById = new Map(members.map((m) => [String(m._id), m.name]));

  const history = [];
  for (let cycle = 1; cycle <= committee.totalMembers; cycle++) {
    const monthPayments = payments.filter((p) => p.cycle === cycle);
    const payout = payouts.find((p) => p.cycle === cycle);
    const receiver = members.find((m) => m.payoutPosition === cycle);

    history.push({
      cycle,
      month: cycleMonth(committee.startDate, cycle),
      receiver: receiver ? receiver.name : null,
      paidCount: monthPayments.length,
      collected: monthPayments.reduce((sum, p) => sum + p.amount, 0),
      paidMembers: monthPayments.map((p) => ({
        name: nameById.get(String(p.member)) || "Removed member",
        paidAt: p.paidAt,
      })),
      payout: payout
        ? {
            to: nameById.get(String(payout.member)),
            amount: payout.amount,
            paidOutAt: payout.paidOutAt,
          }
        : null,
    });
  }

  res.json({
    committee: {
      id: committee._id,
      name: committee.name,
      totalMembers: committee.totalMembers,
    },
    history,
  });
};
// GET /api/committees/:id/reliability  → on-time / late / missed per member
exports.getReliability = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);

  const [members, payments] = await Promise.all([
    Member.find({ committee: committee._id }).sort({
      payoutPosition: 1,
      createdAt: 1,
    }),
    Payment.find({ committee: committee._id }),
  ]);

  // Only judge months that are already over
  const now = new Date();
  const endedCycles = [];
  for (let c = 1; c <= committee.totalMembers; c++) {
    if (now >= cycleMonth(committee.startDate, c + 1)) endedCycles.push(c);
  }

  // Quick lookup: "memberId-cycle" → payment
  const paymentByKey = new Map(
    payments.map((p) => [`${p.member}-${p.cycle}`, p]),
  );

  const report = members.map((m) => {
    let onTime = 0;
    let late = 0;
    let missed = 0;

    for (const c of endedCycles) {
      const payment = paymentByKey.get(`${m._id}-${c}`);
      const deadline = cycleMonth(committee.startDate, c + 1); // first day of the next month
      if (!payment) missed++;
      else if (payment.paidAt < deadline) onTime++;
      else late++;
    }

    const due = endedCycles.length;
    const score = due > 0 ? Math.round((onTime / due) * 100) : null;

    let rating = "no_data";
    if (score !== null) {
      if (score >= 90) rating = "excellent";
      else if (score >= 70) rating = "good";
      else rating = "needs_attention";
    }

    return {
      id: m._id,
      name: m.name,
      payoutPosition: m.payoutPosition,
      due,
      onTime,
      late,
      missed,
      score,
      rating,
    };
  });

  // Members who need attention first
  report.sort((a, b) => (a.score ?? 101) - (b.score ?? 101));

  res.json({ monthsChecked: endedCycles.length, members: report });
};
