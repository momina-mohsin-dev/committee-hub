const router = require("express").Router();
const { getPublicStatus } = require("../controllers/dashboardController");

// ⚠️ No login on purpose: anyone with the secret link can VIEW (read-only)
router.get("/share/:token", getPublicStatus); // GET /api/public/share/:token

module.exports = router;
