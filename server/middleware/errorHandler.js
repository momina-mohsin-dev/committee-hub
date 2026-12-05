// Runs when no route matched the request
const notFound = (req, res) => {
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Central error handler. Express 5 sends errors from async controllers here automatically.
// It must have 4 parameters (err, req, res, next) so Express knows it handles errors.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.code === 11000) {
    // MongoDB duplicate key (a unique index was broken)
    return res
      .status(409)
      .json({ message: "Duplicate value", fields: err.keyValue });
  }
  if (err.name === "ValidationError") {
    // Mongoose schema validation failed
    return res
      .status(400)
      .json({ message: Object.values(err.errors)[0].message });
  }
  if (err.name === "CastError") {
    // e.g. an invalid MongoDB id in the URL
    return res.status(400).json({ message: "Invalid ID format" });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    message:
      status === 500 ? "Something went wrong on the server" : err.message,
  });
};

module.exports = { notFound, errorHandler };
