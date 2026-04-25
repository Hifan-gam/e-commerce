const express = require("express");
const { body, param } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authRequired } = require("../middleware/auth");
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cartController");

const router = express.Router();

router.use(authRequired);

router.get("/", getCart);

router.post(
  "/add",
  [
    body("productId").isMongoId(),
    body("quantity").optional().isInt({ min: 1, max: 99 }).toInt(),
  ],
  validate,
  addToCart
);

router.put(
  "/update",
  [
    body("productId").isMongoId(),
    body("quantity").isInt({ min: 1, max: 99 }).toInt(),
  ],
  validate,
  updateCartItem
);

router.delete(
  "/remove",
  [body("productId").isMongoId()],
  validate,
  removeFromCart
);

router.delete("/clear", clearCart);

module.exports = router;

