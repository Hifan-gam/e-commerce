const crypto = require("crypto");
const mongoose = require("mongoose");

const { loadEnv } = require("../config/env");
const AppError = require("../utils/AppError");
const { asyncHandler } = require("../utils/asyncHandler");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");

const env = loadEnv();

function computeRazorpaySignature(orderId, paymentId, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
}

const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature } =
    req.body;

  if (!env.RAZORPAY_KEY_SECRET) {
    throw new AppError("Razorpay is not configured", 500);
  }

  const expected = computeRazorpaySignature(
    razorpayOrderId,
    razorpayPaymentId,
    env.RAZORPAY_KEY_SECRET
  );

  // Start a transaction so stock updates + order updates are consistent.
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const order = await Order.findOne({ _id: orderId, userId: req.user.id }).session(session);
    if (!order) throw new AppError("Order not found", 404);
    if (order.paymentProvider?.provider !== "razorpay") {
      throw new AppError("Order payment provider mismatch", 400);
    }
    if (order.paymentStatus !== "pending") {
      throw new AppError("Order payment already processed", 409);
    }
    if (order.paymentProvider.providerOrderId !== razorpayOrderId) {
      throw new AppError("Razorpay order id mismatch", 400);
    }

    if (expected !== razorpaySignature) {
      order.paymentStatus = "failed";
      order.orderStatus = "cancelled";
      await order.save({ session });
      await session.abortTransaction();
      throw new AppError("Invalid Razorpay signature", 400);
    }

    // Decrement stock (guarded by stock >= qty).
    for (const line of order.products) {
      const qty = line.quantity;
      const result = await Product.updateOne(
        { _id: line.productId, stock: { $gte: qty } },
        { $inc: { stock: -qty } }
      ).session(session);

      if (result.modifiedCount !== 1) {
        order.paymentStatus = "failed";
        order.orderStatus = "cancelled";
        await order.save({ session });
        await session.abortTransaction();
        throw new AppError("Insufficient stock during payment confirmation", 409);
      }
    }

    order.paymentStatus = "paid";
    order.orderStatus = "processing";
    order.paymentProvider.razorpayPaymentId = razorpayPaymentId;
    await order.save({ session });

    // Clear cart only after successful payment.
    await Cart.updateOne(
      { userId: req.user.id },
      { $set: { products: [] } }
    ).session(session);

    await session.commitTransaction();

    return res.json({
      message: "Razorpay payment verified",
      orderId: order._id.toString(),
    });
  } catch (err) {
    try {
      await session.abortTransaction();
    } catch (_) {
      // ignore abort errors
    }
    throw err;
  } finally {
    session.endSession();
  }
});

module.exports = { verifyRazorpayPayment };

