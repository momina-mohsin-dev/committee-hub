const mongoose = require("mongoose");

const committeeSchema = new mongoose.Schema(
  {
    // The user who created and runs this committee (like a foreign key in SQL)
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Committee name is required"],
      trim: true,
      maxlength: [100, "Name cannot be longer than 100 characters"],
    },
    amountPerMember: {
      type: Number,
      required: [true, "Monthly amount is required"],
      min: [1, "Amount must be at least 1"],
    },
    totalMembers: {
      type: Number,
      required: [true, "Number of members is required"],
      min: [2, "A committee needs at least 2 members"],
      max: [100, "A committee can have at most 100 members"],
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    // 'fixed' = admin sets the order, 'draw' = random draw
    payoutMode: {
      type: String,
      enum: ["fixed", "draw"],
      default: "fixed",
    },
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active",
    },
    // Secret code for the read-only share link (empty = link turned off)
    shareToken: {
      type: String,
      unique: true,
      sparse: true, // many committees can have NO token; the ones that do must be unique
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Committee", committeeSchema);
