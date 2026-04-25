const mongoose = require("mongoose");

async function connectMongo(mongoUri) {
  if (!mongoUri) throw new Error("Missing mongoUri");
  mongoose.set("strictQuery", true);

  // Recommended options for Mongoose v7+
  await mongoose.connect(mongoUri, {
    autoIndex: process.env.NODE_ENV !== "production",
  });
}

module.exports = { connectMongo };

