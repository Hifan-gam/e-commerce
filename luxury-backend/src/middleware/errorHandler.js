const AppError = require("../utils/AppError");

function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error(err);

  const statusCode =
    err instanceof AppError ? err.statusCode : err.statusCode || 500;

  res.status(statusCode).json({
    message: statusCode === 500 ? "Internal server error" : err.message,
    ...(process.env.NODE_ENV !== "production" && err.details
      ? { details: err.details }
      : null),
  });
}

module.exports = { notFoundHandler, errorHandler };

