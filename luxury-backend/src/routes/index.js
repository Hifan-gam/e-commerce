const express = require("express");

const authRoutes = require("./auth");
const productRoutes = require("./products");
const cartRoutes = require("./cart");
const wishlistRoutes = require("./wishlist");
const orderRoutes = require("./orders");
const razorpayRoutes = require("./payments/razorpay");
const stripeRoutes = require("./payments/stripe");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/products", productRoutes);
router.use("/cart", cartRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/orders", orderRoutes);

router.use("/payments/razorpay", razorpayRoutes);
router.use("/payments/stripe", stripeRoutes);

module.exports = router;

