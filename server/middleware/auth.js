const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Only lets the request through if it has a valid token.
// The client must send this header:  Authorization: Bearer <token>
const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not logged in" });
  }

  let decoded;
  try {
    decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
  } catch {
    return res
      .status(401)
      .json({ message: "Invalid or expired token, please log in again" });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return res
      .status(401)
      .json({ message: "User for this token no longer exists" });
  }

  req.user = user; // controllers can now use req.user
  next();
};

module.exports = protect;
