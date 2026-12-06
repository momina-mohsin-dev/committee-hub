const router = require("express").Router();
const protect = require("../middleware/auth");
const {
  committeeRules,
  committeeUpdateRules,
  memberRules,
  paymentRules,
  payoutRules,
  validate,
} = require("../middleware/validate");
const {
  createCommittee,
  getMyCommittees,
  getCommittee,
  updateCommittee,
  deleteCommittee,
} = require("../controllers/committeeController");
const { addMember, drawPositions } = require("../controllers/memberController");
const { markPaid, recordPayout } = require("../controllers/paymentController");

// Every committee route needs the user to be logged in
router.use(protect);

router
  .route("/")
  .get(getMyCommittees) // GET  /api/committees
  .post(committeeRules, validate, createCommittee); // POST /api/committees

router
  .route("/:id")
  .get(getCommittee) // GET    /api/committees/:id
  .put(committeeUpdateRules, validate, updateCommittee) // PUT    /api/committees/:id
  .delete(deleteCommittee); // DELETE /api/committees/:id

// Members
router.post("/:id/members", memberRules, validate, addMember); // POST /api/committees/:id/members
router.post("/:id/draw", drawPositions); // POST /api/committees/:id/draw

// Payments and payouts
router.post("/:id/payments", paymentRules, validate, markPaid); // POST /api/committees/:id/payments
router.post("/:id/payouts", payoutRules, validate, recordPayout); // POST /api/committees/:id/payouts

module.exports = router;
