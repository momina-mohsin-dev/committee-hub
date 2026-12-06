const router = require("express").Router();
const protect = require("../middleware/auth");
const {
  committeeRules,
  committeeUpdateRules,
  memberRules, // NEW
  validate,
} = require("../middleware/validate");
const {
  createCommittee,
  getMyCommittees,
  getCommittee,
  updateCommittee,
  deleteCommittee,
} = require("../controllers/committeeController");
const { addMember, drawPositions } = require("../controllers/memberController"); // NEW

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

// NEW: member routes that belong to a committee
router.post("/:id/members", memberRules, validate, addMember); // POST /api/committees/:id/members
router.post("/:id/draw", drawPositions); // POST /api/committees/:id/draw

module.exports = router;
