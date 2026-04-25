const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const { loadEnv } = require("../config/env");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const { asyncHandler } = require("../utils/asyncHandler");

const env = loadEnv();

const SALT_ROUNDS = 12;

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  // Prevent registering as admin from the client.
  const finalRole = role && req.user?.role === "admin" ? role : "user";

  const existing = await User.findOne({ email: email.toLowerCase() }).lean();
  if (existing) throw new AppError("Email already in use", 409);

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: passwordHash,
    role: finalRole,
  });

  res.status(201).json({
    message: "Registered successfully",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      wishlist: user.wishlist,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new AppError("Invalid credentials", 401);

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new AppError("Invalid credentials", 401);

  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

  res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      wishlist: user.wishlist,
    },
  });
});

const profile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password").lean();
  if (!user) throw new AppError("User not found", 404);

  res.json({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    wishlist: user.wishlist,
    createdAt: user.createdAt,
  });
});

module.exports = { register, login, profile };

