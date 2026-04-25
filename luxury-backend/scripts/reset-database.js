/**
 * Reset Database Script
 * Run with: node scripts/reset-database.js
 * 
 * This will:
 * 1. Clear all existing data
 * 2. Seed fresh sample data
 */

const { execSync } = require("child_process");

console.log("🔄 Resetting database...\n");

try {
  console.log("Step 1: Clearing database...");
  execSync("node scripts/clear-database.js", { stdio: "inherit" });
  
  console.log("\nStep 2: Seeding fresh data...");
  execSync("node src/utils/seedData.js", { stdio: "inherit" });
  
  console.log("\n✅ Database reset complete!");
} catch (error) {
  console.error("❌ Error resetting database:", error.message);
  process.exit(1);
}
