/**
 * Clear Database Script
 * Run with: node scripts/clear-database.js
 * 
 * WARNING: This will delete ALL data from your database!
 * Use only in development.
 */

const mongoose = require("mongoose");
const { loadEnv } = require("../src/config/env");
const { connectMongo } = require("../src/config/db");

const env = loadEnv();

async function clearDatabase() {
  try {
    console.log("⚠️  WARNING: This will delete ALL data from your database!");
    console.log(`Database: ${env.MONGODB_URI}`);
    console.log("\nWaiting 3 seconds... Press Ctrl+C to cancel\n");

    await new Promise((resolve) => setTimeout(resolve, 3000));

    console.log("🔌 Connecting to MongoDB...");
    await connectMongo(env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    console.log("🗑️  Clearing all collections...");
    
    const collections = await mongoose.connection.db.collections();
    
    for (const collection of collections) {
      await collection.deleteMany({});
      console.log(`   ✓ Cleared ${collection.collectionName}`);
    }

    console.log("\n✅ Database cleared successfully!");
    console.log("\n💡 Tip: Run 'npm run seed' to add sample data");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error clearing database:", error);
    process.exit(1);
  }
}

clearDatabase();
