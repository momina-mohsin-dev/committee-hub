const router = require("express").Router();
const protect = require("../middleware/auth");
const { memberUpdateRules, validate } = require("../middleware/validate");
const {
  updateMember,
  deleteMember,
} = require("../controllers/memberController");

router.use(protect);

router
  .route("/:memberId")
  .put(memberUpdateRules, validate, updateMember) // PUT    /api/members/:memberId
  .delete(deleteMember); // DELETE /api/members/:memberId

module.exports = router;
