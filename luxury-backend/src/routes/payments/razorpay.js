const express = require("express");
const { body } = require("express-validator");

const { validate } = require("../../middleware/validate");
const { authRequired } = require("../../middleware/auth");
const { verifyRazorpayPayment } = require("../../controllers/razorpayController");

const router = express.Router();

router.use(authRequired);

router.post(
  "/verify",
  [
    body("orderId").isMongoId(),
    body("razorpayPaymentId").isString().trim().notEmpty(),
    body("razorpayOrderId").isString().trim().notEmpty(),
    body("razorpaySignature").isString().trim().notEmpty(),
  ],
  validate,
  verifyRazorpayPayment
);

module.exports = router;

