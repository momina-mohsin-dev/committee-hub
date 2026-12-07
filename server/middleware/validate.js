const { body, validationResult } = require("express-validator");

// Rules for signup
exports.registerRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 50 })
    .withMessage("Name cannot be longer than 50 characters"),
  body("email")
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("Please enter a valid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

// Rules for login
exports.loginRules = [
  body("email")
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("Please enter a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];
// Rules for creating a committee
exports.committeeRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Committee name is required")
    .isLength({ max: 100 })
    .withMessage("Name cannot be longer than 100 characters"),
  body("amountPerMember")
    .isInt({ min: 1 })
    .withMessage("Monthly amount must be a whole number of at least 1")
    .toInt(),
  body("totalMembers")
    .isInt({ min: 2, max: 100 })
    .withMessage("Members must be between 2 and 100")
    .toInt(),
  body("startDate")
    .isISO8601()
    .withMessage("Start date must be a valid date (YYYY-MM-DD)")
    .toDate(),
  body("payoutMode")
    .optional()
    .isIn(["fixed", "draw"])
    .withMessage("Payout mode must be fixed or draw"),
];

// Rules for editing a committee (every field is optional)
exports.committeeUpdateRules = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Committee name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Name cannot be longer than 100 characters"),
  body("amountPerMember")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Monthly amount must be at least 1")
    .toInt(),
  body("totalMembers")
    .optional()
    .isInt({ min: 2, max: 100 })
    .withMessage("Members must be between 2 and 100")
    .toInt(),
  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid date (YYYY-MM-DD)")
    .toDate(),
  body("payoutMode")
    .optional()
    .isIn(["fixed", "draw"])
    .withMessage("Payout mode must be fixed or draw"),
  body("status")
    .optional()
    .isIn(["active", "completed"])
    .withMessage("Status must be active or completed"),
];
// Rules for adding a member
exports.memberRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Member name is required")
    .isLength({ max: 50 })
    .withMessage("Name cannot be longer than 50 characters"),
  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^03\d{9}$/)
    .withMessage("Phone must be like 03001234567"),
  body("payoutPosition")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Payout position must be 1 or more")
    .toInt(),
];

// Rules for editing a member (every field is optional)
exports.memberUpdateRules = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Member name cannot be empty")
    .isLength({ max: 50 })
    .withMessage("Name cannot be longer than 50 characters"),
  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^03\d{9}$/)
    .withMessage("Phone must be like 03001234567"),
  body("payoutPosition")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Payout position must be 1 or more")
    .toInt(),
];
// Rules for marking a payment
exports.paymentRules = [
  body("memberId").isMongoId().withMessage("A valid memberId is required"),
  body("cycle")
    .isInt({ min: 1 })
    .withMessage("Month (cycle) must be 1 or more")
    .toInt(),
];

// Rules for recording a payout
exports.payoutRules = [
  body("cycle")
    .isInt({ min: 1 })
    .withMessage("Month (cycle) must be 1 or more")
    .toInt(),
];
// Rules for the AI reminder writer
exports.reminderRules = [
  body("cycle")
    .isInt({ min: 1 })
    .withMessage("Month (cycle) must be 1 or more")
    .toInt(),
  body("tone")
    .optional()
    .isIn(["polite", "friendly", "firm"])
    .withMessage("Tone must be polite, friendly or firm"),
  body("language")
    .optional()
    .isIn(["english", "urdu", "roman"])
    .withMessage("Language must be english, urdu or roman"),
];
// Runs after the rules. If any rule failed, reply 400 and stop here.
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res
      .status(400)
      .json({ message: errors.array()[0].msg, errors: errors.array() });
  }
  next(); // all good → continue to the controller
};
