const mongoose = require("mongoose");

const payoutSchema = new mongoose.Schema(
  {
    committee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Committee",
      required: true,
    },
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    }, // who received
    cycle: { type: Number, required: true, min: 1 },
    amount: { type: Number, required: true, min: 1 },
    paidOutAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Only ONE payout per month per committee
payoutSchema.index({ committee: 1, cycle: 1 }, { unique: true });

module.exports = mongoose.model("Payout", payoutSchema);
