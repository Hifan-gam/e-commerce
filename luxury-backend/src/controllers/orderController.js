const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const AppError = require("../utils/AppError");
const { asyncHandler } = require("../utils/asyncHandler");
const { loadEnv } = require("../config/env");
const { getRazorpay } = require("../config/razorpay");
const { getStripe } = require("../config/stripe");

const env = loadEnv();

function paiseFromAmount(amount) {
  // Razorpay expects integer in minor units. We assume `amount` is in INR.
  return Math.round(amount * 100);
}

function centsFromAmount(amount) {
  return Math.round(amount * 100);
}

const createOrder = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { shippingAddress, paymentMethod } = req.body;

  const cart = await Cart.findOne({ userId }).lean();
  if (!cart || !cart.products || cart.products.length === 0) {
    throw new AppError("Cart is empty", 400);
  }

  const productIds = cart.products.map((p) => p.productId);
  const productDocs = await Product.find({ _id: { $in: productIds } }).lean();
  const productById = new Map(productDocs.map((p) => [p._id.toString(), p]));

  let totalPrice = 0;
  const orderProducts = [];

  for (const line of cart.products) {
    const p = productById.get(line.productId.toString());
    if (!p) throw new AppError("Product not found in catalog", 404);
    if (p.stock < line.quantity) {
      throw new AppError(`Insufficient stock for ${p.name}`, 409);
    }
    totalPrice += p.price * line.quantity;
    orderProducts.push({ productId: p._id, quantity: line.quantity });
  }

  const order = await Order.create({
    userId,
    products: orderProducts,
    totalPrice,
    paymentStatus: "pending",
    orderStatus: "pending",
    paymentProvider: {
      provider: paymentMethod,
    },
    shippingAddress,
  });

  if (paymentMethod === "razorpay") {
    const razorpay = getRazorpay();

    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      throw new AppError("Razorpay is not configured", 500);
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: paiseFromAmount(totalPrice),
      currency: env.RAZORPAY_CURRENCY,
      receipt: order._id.toString(),
    });

    order.paymentProvider.providerOrderId = razorpayOrder.id;
    await order.save();

    return res.status(201).json({
      orderId: order._id.toString(),
      razorpay: {
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
    });
  }

  if (paymentMethod === "stripe") {
    const stripe = getStripe();

    const lineItems = orderProducts.map((line) => {
      const p = productById.get(line.productId.toString());
      return {
        price_data: {
          currency: env.STRIPE_CURRENCY,
          product_data: {
            name: p.name,
            images: p.images?.slice(0, 1),
          },
          unit_amount: centsFromAmount(p.price),
        },
        quantity: line.quantity,
      };
    });

    const successUrl = `${env.FRONTEND_URL}/checkout?success=${encodeURIComponent(
      order._id.toString()
    )}`;
    const cancelUrl = `${env.FRONTEND_URL}/checkout?cancel=1&orderId=${encodeURIComponent(
      order._id.toString()
    )}`;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        orderId: order._id.toString(),
        userId,
      },
    });

    order.paymentProvider.providerSessionId = session.id;
    await order.save();

    return res.status(201).json({
      orderId: order._id.toString(),
      stripe: {
        sessionId: session.id,
      },
    });
  }

  throw new AppError("Unsupported payment method", 400);
});

const listOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ items: orders });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    userId: req.user.id,
  }).lean();
  if (!order) throw new AppError("Order not found", 404);
  res.json(order);
});

module.exports = { createOrder, listOrders, getOrderById };

