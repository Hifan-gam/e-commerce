const dotenv = require("dotenv");

let cached = null;

function requireEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

function loadEnv() {
  if (cached) return cached;
  dotenv.config();

  const env = {
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: Number(process.env.PORT || 5000),

    MONGODB_URI: requireEnv("MONGODB_URI"),
    JWT_SECRET: requireEnv("JWT_SECRET"),
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",

    // CORS: restrict in production to your frontend origin.
    CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:3000",

    // Optional image uploads to Cloudinary. If not provided, we fallback to local `/uploads`.
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || null,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || null,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || null,

    // Payments
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || null,
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || null,
    RAZORPAY_CURRENCY: process.env.RAZORPAY_CURRENCY || "INR",

    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || null,
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || null,
    STRIPE_CURRENCY: process.env.STRIPE_CURRENCY || "usd",

    // Frontend used to build success/cancel URLs.
    FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
  };

  // If payments are partially configured, fail fast for production security.
  if (env.NODE_ENV === "production") {
    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      // Razorpay can be optional, but be explicit.
      // eslint-disable-next-line no-console
      console.warn("RAZORPAY is not fully configured.");
    }
    if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) {
      // eslint-disable-next-line no-console
      console.warn("Stripe is not fully configured.");
    }
  }

  cached = env;
  return env;
}

module.exports = { loadEnv };

