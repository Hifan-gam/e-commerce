const Cart = require("../models/Cart");
const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const { asyncHandler } = require("../utils/asyncHandler");

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, products: [] });
  }
  return cart;
}

function toCartResponse(cart, productDocs) {
  const productById = new Map(productDocs.map((p) => [p._id.toString(), p]));

  const items = cart.products
    .map((line) => {
      const p = productById.get(line.productId.toString());
      if (!p) return null;
      return {
        product: p,
        quantity: line.quantity,
        lineTotal: p.price * line.quantity,
      };
    })
    .filter(Boolean);

  const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);

  return { items, subtotal };
}

const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  const productIds = cart.products.map((p) => p.productId);
  const products = productIds.length
    ? await Product.find({ _id: { $in: productIds } }).lean()
    : [];

  res.json(toCartResponse(cart.toObject(), products));
});

const addToCart = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { productId, quantity } = req.body;

  const qty = quantity ?? 1;

  const product = await Product.findById(productId).lean();
  if (!product) throw new AppError("Product not found", 404);
  if (product.stock < qty) {
    throw new AppError(`Insufficient stock. Available: ${product.stock}`, 409);
  }

  const cart = await getOrCreateCart(userId);
  const existing = cart.products.find((p) => p.productId.toString() === productId);
  if (existing) {
    const nextQty = existing.quantity + qty;
    if (product.stock < nextQty) {
      throw new AppError(`Insufficient stock. Available: ${product.stock}`, 409);
    }
    existing.quantity = nextQty;
  } else {
    cart.products.push({ productId, quantity: qty });
  }

  await cart.save();

  const products = await Product.find({ _id: { $in: cart.products.map((l) => l.productId) } }).lean();
  res.json(toCartResponse(cart.toObject(), products));
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await getOrCreateCart(req.user.id);

  const product = await Product.findById(productId).lean();
  if (!product) throw new AppError("Product not found", 404);
  if (product.stock < quantity) {
    throw new AppError(`Insufficient stock. Available: ${product.stock}`, 409);
  }

  const existing = cart.products.find((p) => p.productId.toString() === productId);
  if (!existing) throw new AppError("Item not in cart", 404);
  existing.quantity = quantity;

  await cart.save();

  const products = await Product.find({ _id: { $in: cart.products.map((l) => l.productId) } }).lean();
  res.json(toCartResponse(cart.toObject(), products));
});

const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const cart = await getOrCreateCart(req.user.id);
  cart.products = cart.products.filter((p) => p.productId.toString() !== productId);
  await cart.save();

  const products = await Product.find({ _id: { $in: cart.products.map((l) => l.productId) } }).lean();
  res.json(toCartResponse(cart.toObject(), products));
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  cart.products = [];
  await cart.save();
  res.json({ message: "Cart cleared" });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };

