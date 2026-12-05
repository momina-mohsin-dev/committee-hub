const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Create a signed token (JWT) that contains the user's id
const createToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// Only send safe fields back to the client (never the password)
const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

// POST /api/auth/register
exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  // Stop if the email is already registered
  const existing = await User.findOne({ email });
  if (existing) {
    return res
      .status(409)
      .json({ message: "An account with this email already exists" });
  }

  // Save the user (the model hashes the password automatically)
  const user = await User.create({ name, email, password });
  res
    .status(201)
    .json({ token: createToken(user._id), user: userResponse(user) });
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  // Password is hidden by default, so ask for it explicitly
  const user = await User.findOne({ email }).select("+password");

  // Same message for wrong email AND wrong password (security)
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({ token: createToken(user._id), user: userResponse(user) });
};
// GET /api/auth/me  (protected)
exports.getMe = async (req, res) => {
  res.json({ user: userResponse(req.user) });
};
