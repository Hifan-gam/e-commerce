const express = require("express");
const multer = require("multer");
const { body, param, query } = require("express-validator");

const { validate } = require("../middleware/validate");
const { authRequired, adminOnly } = require("../middleware/auth");
const {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) return cb(new Error("Only images are allowed"));
    return cb(null, true);
  },
});

router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }).toInt(),
    query("limit").optional().isInt({ min: 1, max: 60 }).toInt(),
    query("category").optional().isString().trim(),
    query("brand").optional().isString().trim(),
    query("minPrice").optional().isNumeric().toFloat(),
    query("maxPrice").optional().isNumeric().toFloat(),
    query("search").optional().isString().trim(),
    query("sort")
      .optional()
      .isIn(["featured", "ratingDesc", "priceAsc", "priceDesc"]),
  ],
  validate,
  listProducts
);

router.get(
  "/:id",
  [param("id").isMongoId()],
  validate,
  getProductById
);

router.post(
  "/",
  authRequired,
  adminOnly,
  upload.array("images", 8),
  [
    body("name").isString().isLength({ min: 2, max: 120 }).trim(),
    body("description").isString().isLength({ min: 10, max: 5000 }).trim(),
    body("price").isNumeric().toFloat(),
    body("category").isIn(["watch", "handbag", "perfume", "jewelry"]),
    body("brand").isString().isLength({ min: 2, max: 120 }).trim(),
    body("stock").optional().isInt({ min: 0 }).toInt(),
    body("ratings.average").optional().isNumeric({ min: 0, max: 5 }).toFloat(),
    body("ratings.count").optional().isInt({ min: 0 }).toInt(),
  ],
  validate,
  createProduct
);

router.put(
  "/:id",
  authRequired,
  adminOnly,
  upload.array("images", 8),
  [
    param("id").isMongoId(),
    body("name").optional().isString().isLength({ min: 2, max: 120 }).trim(),
    body("description").optional().isString().isLength({ min: 10, max: 5000 }).trim(),
    body("price").optional().isNumeric().toFloat(),
    body("category").optional().isIn(["watch", "handbag", "perfume", "jewelry"]),
    body("brand").optional().isString().isLength({ min: 2, max: 120 }).trim(),
    body("stock").optional().isInt({ min: 0 }).toInt(),
  ],
  validate,
  updateProduct
);

router.delete(
  "/:id",
  authRequired,
  adminOnly,
  [param("id").isMongoId()],
  validate,
  deleteProduct
);

module.exports = router;

