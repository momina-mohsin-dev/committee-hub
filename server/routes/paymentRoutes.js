const router = require("express").Router();
const protect = require("../middleware/auth");
const { undoPayment } = require("../controllers/paymentController");

router.use(protect);
router.delete("/:paymentId", undoPayment); // DELETE /api/payments/:paymentId

module.exports = router;
