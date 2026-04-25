const User = require("../models/User");
const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const { asyncHandler } = require("../utils/asyncHandler");

const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).lean();
  const wishlistIds = user?.wishlist ?? [];
  if (wishlistIds.length === 0) return res.json({ items: [] });

  const items = await Product.find({ _id: { $in: wishlistIds } }).lean();
  res.json({ items });
});

const addWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findById(productId).select("_id stock").lean();
  if (!product) throw new AppError("Product not found", 404);

  const user = await User.findById(req.user.id);
  const exists = user.wishlist.some((id) => id.toString() === productId);
  if (!exists) user.wishlist.push(productId);
  await user.save();

  res.status(201).json({ message: "Added to wishlist" });
});

const removeWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const user = await User.findById(req.user.id);
  user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  await user.save();

  res.json({ message: "Removed from wishlist" });
});

module.exports = { getWishlist, addWishlistItem, removeWishlistItem };

