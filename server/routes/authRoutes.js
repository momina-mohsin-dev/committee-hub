const router = require("express").Router();
const { register, login } = require("../controllers/authController");
const {
  registerRules,
  loginRules,
  validate,
} = require("../middleware/validate");

// Each route runs left to right: rules → check results → controller
router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);

module.exports = router;
