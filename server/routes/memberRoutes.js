const router = require("express").Router();
const protect = require("../middleware/auth");
const {
  memberUpdateRules,
  reminderRules,
  validate,
} = require("../middleware/validate");
const {
  updateMember,
  deleteMember,
  writeReminder,
} = require("../controllers/memberController");

router.use(protect);

router
  .route("/:memberId")
  .put(memberUpdateRules, validate, updateMember) // PUT    /api/members/:memberId
  .delete(deleteMember); // DELETE /api/members/:memberId

router.post("/:memberId/reminder", reminderRules, validate, writeReminder); // POST /api/members/:memberId/reminder

module.exports = router;
