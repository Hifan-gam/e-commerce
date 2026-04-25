const { loadEnv } = require("./env");
const Stripe = require("stripe");

const env = loadEnv();

const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-04-10",
    })
  : null;

function getStripe() {
  if (!stripe) throw new Error("Stripe is not configured");
  return stripe;
}

module.exports = { stripe, getStripe };

