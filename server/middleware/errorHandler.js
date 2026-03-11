/**
 * Global error handling middleware
 */

const errorHandler = (err, req, res, next) => {
  console.error("🚨 Error:", err);

  // Multer errors
  if (err.message === "File too large") {
    return res.status(400).json({ error: "File size exceeds 100MB limit" });
  }

  if (err.message.includes("Only audio files are allowed")) {
    return res.status(400).json({ error: err.message });
  }

  // MongoDB validation errors
  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: "Validation error",
      details: Object.values(err.errors).map((e) => e.message),
    });
  }

  // Generic error response
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
};

module.exports = errorHandler;
