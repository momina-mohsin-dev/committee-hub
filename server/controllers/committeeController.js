const Committee = require("../models/Committee");
const Member = require("../models/Member");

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
    admin: req.user._id, // the logged-in user becomes the admin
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

  // Can't reduce total members below the number already added
  if (req.body.totalMembers !== undefined) {
    const memberCount = await Member.countDocuments({
      committee: committee._id,
    });
    if (req.body.totalMembers < memberCount) {
      throw httpError(400, `This committee already has ${memberCount} members`);
    }
  }

  // Only copy fields we allow to be changed (never "admin")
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

  await committee.save(); // runs the schema rules again
  res.json({ committee });
};

// DELETE /api/committees/:id  → delete a committee and its members
exports.deleteCommittee = async (req, res) => {
  const committee = await getOwnedCommittee(req.params.id, req.user._id);
  await Member.deleteMany({ committee: committee._id });
  await committee.deleteOne();
  res.json({ message: "Committee deleted" });
};

// Export the helpers so other controllers (members, payments) can reuse them
exports.getOwnedCommittee = getOwnedCommittee;
exports.httpError = httpError;
