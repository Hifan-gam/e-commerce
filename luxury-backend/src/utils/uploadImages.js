const fs = require("fs");
const path = require("path");
const { isCloudinaryConfigured, cloudinary } = require("../config/cloudinary");

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
}

async function uploadToLocal(file) {
  const uploadsDir = path.join(__dirname, "../../uploads");
  ensureDir(uploadsDir);

  const ext = (file.originalname.split(".").pop() || "jpg").toLowerCase();
  const filename = `product_${Date.now()}_${Math.random().toString(16).slice(2)}.${ext}`;
  const fullPath = path.join(uploadsDir, filename);

  await fs.promises.writeFile(fullPath, file.buffer);

  // Served by app.js: /uploads -> static.
  return `/uploads/${filename}`;
}

async function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "luxe_atelier/products" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(file.buffer);
  });
}

async function uploadImages(files) {
  if (!files || files.length === 0) return [];

  const uploads = files.map(async (file) => {
    if (isCloudinaryConfigured()) return uploadToCloudinary(file);
    return uploadToLocal(file);
  });

  return Promise.all(uploads);
}

module.exports = { uploadImages };

