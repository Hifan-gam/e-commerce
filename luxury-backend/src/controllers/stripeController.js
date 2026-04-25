const { getStripe } = require("../config/stripe");
const { loadEnv } = require("../config/env");
const AppError = require("../utils/AppError");
const Order = require("../models/Order");
const Cart = require("../models/Cart");

const env = loadEnv();

const handleStripeWebhook = async (req, res) => {
  const stripe = getStripe();
  const sig = req.headers["stripe-signature"];
  if (!sig) return res.status(400).send("Missing stripe signature");

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // We only care about successful checkout completion for now.
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session?.metadata?.orderId;
    if (orderId) {
      try {
        const order = await Order.findById(orderId);
        if (order && order.paymentStatus !== "paid") {
          order.paymentStatus = "paid";
          order.orderStatus = "processing";
          order.paymentProvider.providerSessionId = session.id;
          await order.save();

          await Cart.updateOne(
            { userId: order.userId },
            { $set: { products: [] } }
          );
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error("Stripe webhook order update failed:", e);
      }
    }
  }

  res.json({ received: true });
};

module.exports = { handleStripeWebhook };

