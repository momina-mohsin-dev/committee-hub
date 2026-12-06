const Member = require("../models/Member");
const { getOwnedCommittee, httpError } = require("./committeeController");
const shuffle = require("../utils/shuffle");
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
    _id: { $ne: excludeMemberId }, // ignore the member being edited
  });
  if (taken)
    throw httpError(
      409,
      `Position ${position} is already taken by ${taken.name}`,
    );
};

// POST /api/committees/:id/members  → add a member
exports.addMember = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);

  // Stop if the committee already has all its members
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
  await member.deleteOne();
  res.json({ message: "Member removed" });
};
// POST /api/committees/:id/draw  → random payout order
exports.drawPositions = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);
  const members = await Member.find({ committee: committee._id });

  // Every member must be added before a fair draw
  if (members.length < committee.totalMembers) {
    throw httpError(
      400,
      `Add all ${committee.totalMembers} members before the draw (currently ${members.length})`,
    );
  }

  // Shuffle, then give positions 1, 2, 3... in the new order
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
