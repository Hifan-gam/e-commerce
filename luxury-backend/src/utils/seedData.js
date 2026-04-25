/**
 * Database Seeder Script
 * Run with: node src/utils/seedData.js
 * 
 * This script populates the database with sample luxury products
 * for testing and development purposes.
 */

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { loadEnv } = require("../config/env");
const { connectMongo } = require("../config/db");
const User = require("../models/User");
const Product = require("../models/Product");

const env = loadEnv();

// Sample luxury products
const sampleProducts = [
  // Watches
  {
    name: "Rolex Submariner Date",
    description: "The Rolex Submariner Date is a legendary diving watch with a distinctive design and exceptional performance. Features a 41mm Oystersteel case, black Cerachrom bezel, and automatic movement.",
    price: 14500,
    category: "watch",
    brand: "Rolex",
    images: ["https://images.unsplash.com/photo-1523170335258-f5ed11844a49"],
    ratings: { average: 4.9, count: 156 },
    stock: 5,
  },
  {
    name: "Patek Philippe Nautilus",
    description: "An iconic luxury sports watch with an elegant octagonal bezel and integrated bracelet. Crafted in stainless steel with a blue dial and automatic movement.",
    price: 52000,
    category: "watch",
    brand: "Patek Philippe",
    images: ["https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e"],
    ratings: { average: 5.0, count: 89 },
    stock: 2,
  },
  {
    name: "Omega Speedmaster Professional",
    description: "The legendary Moonwatch worn by astronauts. Features a 42mm stainless steel case, black dial with luminous hands, and manual-winding chronograph movement.",
    price: 6800,
    category: "watch",
    brand: "Omega",
    images: ["https://images.unsplash.com/photo-1614164185128-e4ec99c436d7"],
    ratings: { average: 4.8, count: 234 },
    stock: 12,
  },
  {
    name: "Audemars Piguet Royal Oak",
    description: "A masterpiece of haute horlogerie with an octagonal bezel, 'Grande Tapisserie' dial, and integrated bracelet. 41mm rose gold case with automatic movement.",
    price: 78000,
    category: "watch",
    brand: "Audemars Piguet",
    images: ["https://images.unsplash.com/photo-1622434641406-a158123450f9"],
    ratings: { average: 4.9, count: 67 },
    stock: 3,
  },

  // Handbags
  {
    name: "Hermès Birkin 35",
    description: "The ultimate status symbol in luxury handbags. Handcrafted in Togo leather with palladium hardware. Features spacious interior and iconic lock and key.",
    price: 125000,
    category: "handbag",
    brand: "Hermès",
    images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3"],
    ratings: { average: 5.0, count: 45 },
    stock: 1,
  },
  {
    name: "Chanel Classic Flap Bag",
    description: "Timeless elegance in quilted lambskin leather. Features the iconic CC turn-lock closure, chain strap, and burgundy interior. Medium size perfect for day or evening.",
    price: 8900,
    category: "handbag",
    brand: "Chanel",
    images: ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d"],
    ratings: { average: 4.9, count: 178 },
    stock: 8,
  },
  {
    name: "Louis Vuitton Neverfull MM",
    description: "Iconic monogram canvas tote with spacious interior. Features leather trim, adjustable side laces, and removable pouch. Perfect for everyday luxury.",
    price: 1850,
    category: "handbag",
    brand: "Louis Vuitton",
    images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7"],
    ratings: { average: 4.7, count: 312 },
    stock: 15,
  },
  {
    name: "Gucci Dionysus Shoulder Bag",
    description: "Distinctive shoulder bag with tiger head closure and embroidered details. Features suede and leather construction with sliding chain strap.",
    price: 3200,
    category: "handbag",
    brand: "Gucci",
    images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa"],
    ratings: { average: 4.6, count: 145 },
    stock: 10,
  },

  // Perfumes
  {
    name: "Chanel No. 5 Eau de Parfum",
    description: "The world's most iconic fragrance. A timeless floral aldehyde with notes of ylang-ylang, rose, jasmine, and vanilla. 100ml bottle.",
    price: 165,
    category: "perfume",
    brand: "Chanel",
    images: ["https://images.unsplash.com/photo-1541643600914-78b084683601"],
    ratings: { average: 4.8, count: 892 },
    stock: 50,
  },
  {
    name: "Tom Ford Black Orchid",
    description: "A luxurious and sensual fragrance with notes of black truffle, ylang-ylang, bergamot, and patchouli. 100ml eau de parfum.",
    price: 185,
    category: "perfume",
    brand: "Tom Ford",
    images: ["https://images.unsplash.com/photo-1592945403244-b3fbafd7f539"],
    ratings: { average: 4.7, count: 456 },
    stock: 35,
  },
  {
    name: "Dior Sauvage Eau de Toilette",
    description: "A powerful and noble fragrance with notes of bergamot, pepper, and ambroxan. Fresh and sophisticated. 100ml bottle.",
    price: 135,
    category: "perfume",
    brand: "Dior",
    images: ["https://images.unsplash.com/photo-1588405748880-12d1d2a59d75"],
    ratings: { average: 4.9, count: 678 },
    stock: 60,
  },
  {
    name: "Creed Aventus",
    description: "A sophisticated blend of pineapple, birch, musk, and oakmoss. One of the most celebrated fragrances in modern perfumery. 100ml.",
    price: 445,
    category: "perfume",
    brand: "Creed",
    images: ["https://images.unsplash.com/photo-1563170351-be82bc888aa4"],
    ratings: { average: 4.8, count: 234 },
    stock: 25,
  },

  // Jewelry
  {
    name: "Cartier Love Bracelet",
    description: "Iconic 18k yellow gold bracelet with screw motif. Comes with screwdriver. A symbol of eternal love and commitment.",
    price: 7150,
    category: "jewelry",
    brand: "Cartier",
    images: ["https://images.unsplash.com/photo-1515562141207-7a88fb7ce338"],
    ratings: { average: 4.9, count: 167 },
    stock: 8,
  },
  {
    name: "Tiffany & Co. Diamond Solitaire Ring",
    description: "Classic engagement ring featuring a 1.5 carat round brilliant diamond in platinum setting. Timeless elegance and exceptional craftsmanship.",
    price: 18500,
    category: "jewelry",
    brand: "Tiffany & Co.",
    images: ["https://images.unsplash.com/photo-1605100804763-247f67b3557e"],
    ratings: { average: 5.0, count: 89 },
    stock: 5,
  },
  {
    name: "Bulgari Serpenti Necklace",
    description: "Iconic serpent necklace in 18k rose gold with pavé diamonds. Features articulated design and signature Bulgari craftsmanship.",
    price: 32000,
    category: "jewelry",
    brand: "Bulgari",
    images: ["https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f"],
    ratings: { average: 4.8, count: 56 },
    stock: 3,
  },
  {
    name: "Van Cleef & Arpels Alhambra Bracelet",
    description: "Delicate 18k yellow gold bracelet with five mother-of-pearl clover motifs. A symbol of luck and elegance.",
    price: 4200,
    category: "jewelry",
    brand: "Van Cleef & Arpels",
    images: ["https://images.unsplash.com/photo-1611591437281-460bfbe1220a"],
    ratings: { average: 4.9, count: 123 },
    stock: 12,
  },
];

// Sample users
const sampleUsers = [
  {
    name: "Admin User",
    email: "admin@luxe.com",
    password: "Admin123!",
    role: "admin",
  },
  {
    name: "John Doe",
    email: "john@example.com",
    password: "User123!",
    role: "user",
  },
  {
    name: "Jane Smith",
    email: "jane@example.com",
    password: "User123!",
    role: "user",
  },
];

async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");

    // Connect to MongoDB
    await connectMongo(env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log("✅ Existing data cleared");

    // Create users
    console.log("👥 Creating users...");
    const hashedUsers = await Promise.all(
      sampleUsers.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 12),
      }))
    );
    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Create products
    console.log("📦 Creating products...");
    const createdProducts = await Product.insertMany(sampleProducts);
    console.log(`✅ Created ${createdProducts.length} products`);

    // Summary
    console.log("\n🎉 Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`   Users: ${createdUsers.length}`);
    console.log(`   Products: ${createdProducts.length}`);
    console.log("\n👤 Test Accounts:");
    console.log("   Admin:");
    console.log("     Email: admin@luxe.com");
    console.log("     Password: Admin123!");
    console.log("   User:");
    console.log("     Email: john@example.com");
    console.log("     Password: User123!");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

// Run the seeder
seedDatabase();
