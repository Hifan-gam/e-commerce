const jwt = require("jsonwebtoken");
const { loadEnv } = require("../config/env");
const User = require("../models/User");
const AppError = require("../utils/AppError");

const env = loadEnv();

async function authRequired(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new AppError("Missing authorization token", 401);
    }
    const token = header.slice("Bearer ".length);
    const payload = jwt.verify(token, env.JWT_SECRET);

    const user = await User.findById(payload.sub).select("_id role").lean();
    if (!user) throw new AppError("Invalid token user", 401);

    req.user = { id: user._id.toString(), role: user.role };
    next();
  } catch (err) {
    next(err instanceof AppError ? err : new AppError("Unauthorized", 401));
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return next(new AppError("Admin access required", 403));
  }
  return next();
}

module.exports = { authRequired, adminOnly };

