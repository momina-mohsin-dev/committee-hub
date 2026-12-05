const router = require("express").Router();
const { register, login, getMe } = require("../controllers/authController");
const {
  registerRules,
  loginRules,
  validate,
} = require("../middleware/validate");
const protect = require("../middleware/auth");

router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);
router.get("/me", protect, getMe); // protected route

module.exports = router;
