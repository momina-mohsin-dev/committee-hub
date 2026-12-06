const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
  {
    // Which committee this member belongs to
    committee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Committee",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Member name is required"],
      trim: true,
      maxlength: [50, "Name cannot be longer than 50 characters"],
    },
    phone: {
      type: String,
      trim: true,
    },
    // Which month this member receives the pot (1 = first month, 2 = second...)
    payoutPosition: {
      type: Number,
      min: 1,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Member", memberSchema);
