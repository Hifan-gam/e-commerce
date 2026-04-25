const { validationResult } = require("express-validator");
const AppError = require("../utils/AppError");

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return next(
      new AppError("Validation failed", 400, result.array().map((e) => e.msg))
    );
  }
  return next();
}

module.exports = { validate };

