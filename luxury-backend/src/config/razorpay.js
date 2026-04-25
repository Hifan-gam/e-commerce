const { loadEnv } = require("./env");
const Razorpay = require("razorpay");

const env = loadEnv();

const razorpay =
  env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: env.RAZORPAY_KEY_ID,
        key_secret: env.RAZORPAY_KEY_SECRET,
      })
    : null;

function getRazorpay() {
  if (!razorpay) throw new Error("Razorpay is not configured");
  return razorpay;
}

module.exports = { getRazorpay, razorpay };

