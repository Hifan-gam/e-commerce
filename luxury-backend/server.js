const app = require("./app");
const { loadEnv } = require("./src/config/env");
const { connectMongo } = require("./src/config/db");

async function main() {
  const env = loadEnv();
  await connectMongo(env.MONGODB_URI);

  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Luxury backend listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Server failed to start:", err);
  process.exit(1);
});

