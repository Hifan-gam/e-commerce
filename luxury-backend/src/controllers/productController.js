const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const { asyncHandler } = require("../utils/asyncHandler");
const { uploadImages } = require("../utils/uploadImages");

const listProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    category,
    brand,
    minPrice,
    maxPrice,
    search,
    sort = "featured",
  } = req.query;

  const numericMin = minPrice !== undefined ? Number(minPrice) : undefined;
  const numericMax = maxPrice !== undefined ? Number(maxPrice) : undefined;

  const filter = {};
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (typeof numericMin === "number" && !Number.isNaN(numericMin))
    filter.price = { ...(filter.price || {}), $gte: numericMin };
  if (typeof numericMax === "number" && !Number.isNaN(numericMax))
    filter.price = { ...(filter.price || {}), $lte: numericMax };

  if (search) {
    const q = String(search).trim();
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { brand: { $regex: q, $options: "i" } },
    ];
  }

  let sortObj = { createdAt: -1 };
  switch (sort) {
    case "priceAsc":
      sortObj = { price: 1 };
      break;
    case "priceDesc":
      sortObj = { price: -1 };
      break;
    case "ratingDesc":
      sortObj = { "ratings.average": -1, "ratings.count": -1 };
      break;
    case "featured":
    default:
      sortObj = { "ratings.average": -1, "ratings.count": -1, createdAt: -1 };
  }

  const p = Number(page);
  const l = Number(limit);
  const skip = (p - 1) * l;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(l)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    items,
    total,
    page: p,
    limit: l,
    totalPages: Math.ceil(total / l),
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) throw new AppError("Product not found", 404);
  res.json(product);
});

const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    category,
    brand,
    stock,
    ratings = {},
  } = req.body;

  const files = req.files || [];
  if (files.length === 0) throw new AppError("At least one image is required", 400);

  const images = await uploadImages(files);

  const product = await Product.create({
    name,
    description,
    price: Number(price),
    category,
    brand,
    images,
    stock: stock !== undefined ? Number(stock) : 0,
    ratings: {
      average: ratings?.average !== undefined ? Number(ratings.average) : 0,
      count: ratings?.count !== undefined ? Number(ratings.count) : 0,
    },
  });

  res.status(201).json(product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id);
  if (!product) throw new AppError("Product not found", 404);

  const updates = {};
  for (const key of ["name", "description", "price", "category", "brand", "stock"]) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  if (req.body.ratings?.average !== undefined || req.body.ratings?.count !== undefined) {
    updates.ratings = {
      average: req.body.ratings?.average !== undefined ? Number(req.body.ratings.average) : product.ratings.average,
      count: req.body.ratings?.count !== undefined ? Number(req.body.ratings.count) : product.ratings.count,
    };
  }

  const files = req.files || [];
  if (files.length > 0) {
    updates.images = await uploadImages(files);
  }

  Object.assign(product, updates);
  await product.save();

  res.json(product);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deleted = await Product.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError("Product not found", 404);
  res.json({ message: "Product deleted" });
});

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};

