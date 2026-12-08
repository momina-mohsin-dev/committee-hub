const crypto = require("crypto");
const Committee = require("../models/Committee");
const Member = require("../models/Member");
const Payment = require("../models/Payment");
const Payout = require("../models/Payout");

// Helper: create an error with a status code (the error handler sends it as JSON)
const httpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// Helper: find a committee AND check the logged-in user is its admin (authorization)
const getOwnedCommittee = async (committeeId, userId) => {
  const committee = await Committee.findById(committeeId);
  if (!committee) throw httpError(404, "Committee not found");
  if (!committee.admin.equals(userId))
    throw httpError(403, "You do not have access to this committee");
  return committee;
};

// POST /api/committees  → create a committee
exports.createCommittee = async (req, res) => {
  const { name, amountPerMember, totalMembers, startDate, payoutMode } =
    req.body;
  const committee = await Committee.create({
    admin: req.user._id,
    name,
    amountPerMember,
    totalMembers,
    startDate,
    payoutMode,
  });
  res.status(201).json({ committee });
};

// GET /api/committees  → list MY committees only
exports.getMyCommittees = async (req, res) => {
  const committees = await Committee.find({ admin: req.user._id }).sort({
    createdAt: -1,
  });
  res.json({ committees });
};

// GET /api/committees/:id  → one committee with its members
exports.getCommittee = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);
  const members = await Member.find({ committee: committee._id }).sort({
    payoutPosition: 1,
    createdAt: 1,
  });
  res.json({ committee, members });
};

// PUT /api/committees/:id  → edit a committee
exports.updateCommittee = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);

  // LOCK: money-related settings can't change once any payment exists
  const moneyFields = ["amountPerMember", "totalMembers", "startDate"];
  const changingMoneyField = moneyFields.some(
    (field) => req.body[field] !== undefined,
  );
  if (changingMoneyField) {
    const paymentCount = await Payment.countDocuments({
      committee: committee._id,
    });
    if (paymentCount > 0) {
      throw httpError(
        400,
        "Amount, members and start date are locked because payments have been recorded",
      );
    }
  }

  if (req.body.totalMembers !== undefined) {
    const memberCount = await Member.countDocuments({
      committee: committee._id,
    });
    if (req.body.totalMembers < memberCount) {
      throw httpError(400, `This committee already has ${memberCount} members`);
    }
  }

  const allowed = [
    "name",
    "amountPerMember",
    "totalMembers",
    "startDate",
    "payoutMode",
    "status",
  ];
  for (const field of allowed) {
    if (req.body[field] !== undefined) committee[field] = req.body[field];
  }

  await committee.save();
  res.json({ committee });
};

// DELETE /api/committees/:id  → delete a committee and EVERYTHING linked to it
exports.deleteCommittee = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);
  await Payment.deleteMany({ committee: committee._id });
  await Payout.deleteMany({ committee: committee._id });
  await Member.deleteMany({ committee: committee._id });
  await committee.deleteOne();
  res.json({ message: "Committee deleted" });
};
// POST /api/committees/:id/share  → create (or replace) the share link
exports.createShareLink = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);
  committee.shareToken = crypto.randomBytes(24).toString("hex"); // 48 random characters
  await committee.save();
  res.json({ shareToken: committee.shareToken });
};

// DELETE /api/committees/:id/share  → turn the share link off
exports.removeShareLink = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);
  committee.shareToken = undefined;
  await committee.save();
  res.json({ message: "Share link turned off" });
};
exports.getOwnedCommittee = getOwnedCommittee;
exports.httpError = httpError;
