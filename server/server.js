require("dotenv").config(); // load values from .env into process.env

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const app = express();

// Middleware: runs on every request
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json()); // read JSON request bodies into req.body

// Test route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/auth", authRoutes);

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
