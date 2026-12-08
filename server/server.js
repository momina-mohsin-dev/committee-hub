const publicRoutes = require("./routes/publicRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const memberRoutes = require("./routes/memberRoutes");
require("dotenv").config(); // load values from .env into process.env

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const committeeRoutes = require("./routes/committeeRoutes");
const app = express();
const { notFound, errorHandler } = require("./middleware/errorHandler");

// Middleware: runs on every request
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json()); // read JSON request bodies into req.body

// Test route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/auth", authRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/committees", committeeRoutes);
app.use("/api/members", memberRoutes);
// Error handling (must come AFTER all routes)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start the server only after the database connects
connectDB()
  .then(() => {
    app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`),
    );
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });
