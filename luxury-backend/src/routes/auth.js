const express = require("express");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { register, login, profile } = require("../controllers/authController");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").isString().isLength({ min: 2, max: 80 }).trim(),
    body("email").isEmail().normalizeEmail(),
    body("password").isString().isLength({ min: 8, max: 200 }),
    body("role").optional().isIn(["user", "admin"]),
  ],
  validate,
  register
);

router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").isString().isLength({ min: 1 })],
  validate,
  login
);

router.get("/profile", authRequired, profile);

module.exports = router;

