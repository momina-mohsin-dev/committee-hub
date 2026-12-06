const router = require("express").Router();
const protect = require("../middleware/auth");
const {
  committeeRules,
  committeeUpdateRules,
  validate,
} = require("../middleware/validate");
const {
  createCommittee,
  getMyCommittees,
  getCommittee,
  updateCommittee,
  deleteCommittee,
} = require("../controllers/committeeController");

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

module.exports = router;
