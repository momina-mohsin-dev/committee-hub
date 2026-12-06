const Member = require("../models/Member");
const Payment = require("../models/Payment");
const Payout = require("../models/Payout");
const { getOwnedCommittee, httpError } = require("./committeeController");

// Helper: the month must exist in this committee
const checkCycle = (committee, cycle) => {
  if (cycle > committee.totalMembers) {
    throw httpError(
      400,
      `Month must be between 1 and ${committee.totalMembers}`,
    );
  }
};

// POST /api/committees/:id/payments   body: { memberId, cycle }
exports.markPaid = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);
  const { memberId, cycle } = req.body;
  checkCycle(committee, cycle);

  // The member must belong to THIS committee
  const member = await Member.findOne({
    _id: memberId,
    committee: committee._id,
  });
  if (!member) throw httpError(404, "Member not found in this committee");

  const already = await Payment.findOne({ member: member._id, cycle });
  if (already)
    throw httpError(409, `${member.name} has already paid for month ${cycle}`);

  // The SERVER decides the amount, not the client
  const payment = await Payment.create({
    committee: committee._id,
    member: member._id,
    cycle,
    amount: committee.amountPerMember,
  });
  res.status(201).json({ payment });
};

// DELETE /api/payments/:paymentId   → undo a payment marked by mistake
exports.undoPayment = async (req, res) => {
  const payment = await Payment.findById(req.params.paymentId);
  if (!payment) throw httpError(404, "Payment not found");
  await getOwnedCommittee(payment.committee, req.user._id); // authorization

  // Once the month is paid out, its payments are final
  const payout = await Payout.findOne({
    committee: payment.committee,
    cycle: payment.cycle,
  });
  if (payout)
    throw httpError(
      400,
      `Cannot undo: month ${payment.cycle} has already been paid out`,
    );

  await payment.deleteOne();
  res.json({ message: "Payment removed" });
};

// POST /api/committees/:id/payouts   body: { cycle }
exports.recordPayout = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);
  const { cycle } = req.body;
  checkCycle(committee, cycle);

  // Rule 1: payouts happen in order (month 1, then 2, then 3...)
  const payoutCount = await Payout.countDocuments({ committee: committee._id });
  if (cycle <= payoutCount)
    throw httpError(400, `Month ${cycle} has already been paid out`);
  if (cycle > payoutCount + 1)
    throw httpError(400, `Record the month ${payoutCount + 1} payout first`);

  // Rule 2: all members must be added
  const memberCount = await Member.countDocuments({ committee: committee._id });
  if (memberCount < committee.totalMembers) {
    throw httpError(400, `Add all ${committee.totalMembers} members first`);
  }

  // Rule 3: find this month's receiver (the member whose position = this month)
  const receiver = await Member.findOne({
    committee: committee._id,
    payoutPosition: cycle,
  });
  if (!receiver) {
    throw httpError(
      400,
      `No member has payout position ${cycle}. Set positions or do the draw first`,
    );
  }

  // Rule 4: everyone must have paid for this month
  const paidCount = await Payment.countDocuments({
    committee: committee._id,
    cycle,
  });
  if (paidCount < committee.totalMembers) {
    throw httpError(
      400,
      `${committee.totalMembers - paidCount} member(s) haven't paid for month ${cycle} yet`,
    );
  }

  const payout = await Payout.create({
    committee: committee._id,
    member: receiver._id,
    cycle,
    amount: committee.amountPerMember * committee.totalMembers, // the pot
  });

  // After the last month, the committee is finished
  if (cycle === committee.totalMembers) {
    committee.status = "completed";
    await committee.save();
  }

  res
    .status(201)
    .json({ payout, receiver: { id: receiver._id, name: receiver.name } });
};
