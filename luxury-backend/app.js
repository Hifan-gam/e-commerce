const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const rateLimit = require("express-rate-limit");

const { loadEnv } = require("./src/config/env");
const { notFoundHandler, errorHandler } = require("./src/middleware/errorHandler");

const apiRouter = require("./src/routes");

const env = loadEnv();

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

// Basic rate limiting for public endpoints.
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 250,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Stripe webhook signature verification requires the raw body.
// Parse JSON for all other routes.
app.use((req, res, next) => {
  if (req.originalUrl === "/api/payments/stripe/webhook") {
    return express.raw({ type: "application/json" })(req, res, next);
  }
  return express.json({ limit: "1mb" })(req, res, next);
});

// Serve uploaded images (only used when Cloudinary is not configured).
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api", apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

