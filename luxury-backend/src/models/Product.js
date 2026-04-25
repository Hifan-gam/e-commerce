const mongoose = require("mongoose");

const categories = ["watch", "handbag", "perfume", "jewelry"];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    price: { type: Number, required: true, min: 0, index: true },
    category: { type: String, required: true, enum: categories, index: true },
    brand: { type: String, required: true, trim: true, index: true, maxlength: 120 },
    images: { type: [String], default: [] },
    ratings: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0, min: 0 },
    },
    stock: { type: Number, required: true, min: 0, default: 0, index: true },
  },
  { timestamps: true }
);

// Composite index speeds up common storefront queries.
productSchema.index({ category: 1, brand: 1, price: 1 });

module.exports = mongoose.model("Product", productSchema);

