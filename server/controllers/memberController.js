const Member = require("../models/Member");
const Payment = require("../models/Payment");
const Payout = require("../models/Payout");
const shuffle = require("../utils/shuffle");
const { getOwnedCommittee, httpError } = require("./committeeController");
const { generateReminder } = require("../services/aiService");

// Helper: find a member AND check the logged-in user is admin of its committee
const getOwnedMember = async (memberId, userId) => {
  const member = await Member.findById(memberId);
  if (!member) throw httpError(404, "Member not found");
  const committee = await getOwnedCommittee(member.committee, userId);
  return { member, committee };
};

// Helper: make sure a payout position is inside the committee size and not taken
const checkPosition = async (committee, position, excludeMemberId = null) => {
  if (position > committee.totalMembers) {
    throw httpError(
      400,
      `Payout position must be between 1 and ${committee.totalMembers}`,
    );
  }
  const taken = await Member.findOne({
    committee: committee._id,
    payoutPosition: position,
    _id: { $ne: excludeMemberId },
  });
  if (taken)
    throw httpError(
      409,
      `Position ${position} is already taken by ${taken.name}`,
    );
};

// Helper: has any payout happened in this committee?
const hasPayouts = async (committeeId) =>
  (await Payout.countDocuments({ committee: committeeId })) > 0;

// POST /api/committees/:id/members  → add a member
exports.addMember = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);

  const count = await Member.countDocuments({ committee: committee._id });
  if (count >= committee.totalMembers) {
    throw httpError(
      400,
      `This committee is full (${committee.totalMembers} members)`,
    );
  }

  const { name, phone, payoutPosition } = req.body;
  if (payoutPosition !== undefined)
    await checkPosition(committee, payoutPosition);

  const member = await Member.create({
    committee: committee._id,
    name,
    phone,
    payoutPosition,
  });
  res.status(201).json({ member });
};

// PUT /api/members/:memberId  → edit a member
exports.updateMember = async (req, res) => {
  const { member, committee } = await getOwnedMember(
    req.params.memberId,
    req.user._id,
  );
  const { name, phone, payoutPosition } = req.body;

  if (
    payoutPosition !== undefined &&
    payoutPosition !== member.payoutPosition
  ) {
    // LOCK: positions can't change after the first payout
    if (await hasPayouts(committee._id)) {
      throw httpError(
        400,
        "Payout order is locked because a payout has already happened",
      );
    }
    await checkPosition(committee, payoutPosition, member._id);
    member.payoutPosition = payoutPosition;
  }
  if (name !== undefined) member.name = name;
  if (phone !== undefined) member.phone = phone;

  await member.save();
  res.json({ member });
};

// DELETE /api/members/:memberId  → remove a member
exports.deleteMember = async (req, res) => {
  const { member } = await getOwnedMember(req.params.memberId, req.user._id);

  // LOCK: a member who has paid money can't be removed
  const paymentCount = await Payment.countDocuments({ member: member._id });
  if (paymentCount > 0) {
    throw httpError(
      400,
      `${member.name} has payments recorded and cannot be removed`,
    );
  }

  await member.deleteOne();
  res.json({ message: "Member removed" });
};

// POST /api/committees/:id/draw  → random payout order
exports.drawPositions = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);

  // LOCK: no re-draw after someone has received money
  if (await hasPayouts(committee._id)) {
    throw httpError(
      400,
      "The draw is locked because a payout has already happened",
    );
  }

  const members = await Member.find({ committee: committee._id });
  if (members.length < committee.totalMembers) {
    throw httpError(
      400,
      `Add all ${committee.totalMembers} members before the draw (currently ${members.length})`,
    );
  }

  const shuffled = shuffle(members);
  await Promise.all(
    shuffled.map((member, index) => {
      member.payoutPosition = index + 1;
      return member.save();
    }),
  );

  committee.payoutMode = "draw";
  await committee.save();

  res.json({ message: "Draw complete", members: shuffled });
};
// POST /api/members/:memberId/reminder   body: { cycle, tone, language }
exports.writeReminder = async (req, res) => {
  const { member, committee } = await getOwnedMember(
    req.params.memberId,
    req.user._id,
  );
  const { cycle, tone = "polite", language = "english" } = req.body;

  if (cycle > committee.totalMembers) {
    throw httpError(
      400,
      `Month must be between 1 and ${committee.totalMembers}`,
    );
  }

  const result = await generateReminder({
    memberName: member.name,
    amount: committee.amountPerMember,
    startDate: committee.startDate,
    cycle,
    committeeName: committee.name,
    tone,
    language,
  });

  res.json(result); // { message, source: 'ai' or 'template' }
};
