const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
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
    },
    cycle: { type: Number, required: true, min: 1 }, // which month: 1, 2, 3...
    amount: { type: Number, required: true, min: 1 },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// A member can only pay ONCE per month (database-level protection)
paymentSchema.index({ member: 1, cycle: 1 }, { unique: true });

module.exports = mongoose.model("Payment", paymentSchema);
