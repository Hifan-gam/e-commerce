const express = require("express");
const { body } = require("express-validator");

const { validate } = require("../middleware/validate");
const { authRequired } = require("../middleware/auth");
const {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
} = require("../controllers/wishlistController");

const router = express.Router();

router.use(authRequired);

router.get("/", getWishlist);

router.post(
  "/add",
  [body("productId").isMongoId()],
  validate,
  addWishlistItem
);

router.delete(
  "/remove",
  [body("productId").isMongoId()],
  validate,
  removeWishlistItem
);

module.exports = router;

