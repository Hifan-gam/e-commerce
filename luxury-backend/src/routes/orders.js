const express = require("express");
const { body, param } = require("express-validator");

const { validate } = require("../middleware/validate");
const { authRequired } = require("../middleware/auth");
const { createOrder, listOrders, getOrderById } = require("../controllers/orderController");

const router = express.Router();

router.use(authRequired);

router.post(
  "/",
  [
    body("paymentMethod").isIn(["razorpay", "stripe"]),
    body("shippingAddress.fullName").isString().isLength({ min: 2, max: 120 }),
    body("shippingAddress.email").isEmail().normalizeEmail(),
    body("shippingAddress.address").isString().isLength({ min: 5, max: 300 }),
    body("shippingAddress.city").isString().isLength({ min: 2, max: 80 }),
    body("shippingAddress.country").isString().isLength({ min: 2, max: 80 }),
    body("shippingAddress.postalCode").isString().isLength({ min: 3, max: 30 }),
  ],
  validate,
  createOrder
);

router.get("/", listOrders);

router.get(
  "/:id",
  [param("id").isMongoId()],
  validate,
  getOrderById
);

module.exports = router;

