const { loadEnv } = require("./env");
const cloudinary = require("cloudinary").v2;

const env = loadEnv();

const configured =
  !!env.CLOUDINARY_CLOUD_NAME &&
  !!env.CLOUDINARY_API_KEY &&
  !!env.CLOUDINARY_API_SECRET;

if (configured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

function isCloudinaryConfigured() {
  return configured;
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
};

