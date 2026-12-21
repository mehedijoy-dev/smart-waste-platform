import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Area } from "../models/Area.js";
import { Category } from "../models/Category.js";
import { RecyclingCenter } from "../models/RecyclingCenter.js";

// a simple colored illustration, stored directly as the category image
function illustration(emoji: string, from: string, to: string) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
    `</linearGradient></defs>` +
    `<rect width="640" height="400" fill="url(#g)"/>` +
    `<circle cx="520" cy="80" r="120" fill="#ffffff" fill-opacity="0.12"/>` +
    `<circle cx="90" cy="340" r="150" fill="#ffffff" fill-opacity="0.1"/>` +
    `<text x="320" y="245" font-size="150" text-anchor="middle">${emoji}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const categories = [
  {
    name: "Plastic",
    description:
      "Plastic bottles, containers and packaging that can be cleaned, sorted and recycled into new plastic products.",
    image: illustration("🧴", "#1d4ed8", "#38bdf8"),
    pricePerKg: 25,
    acceptedExamples: [
      "Water bottles",
      "Food containers",
      "Shampoo bottles",
      "Plastic bags",
      "Packaging film",
    ],
  },
  {
    name: "Paper",
    description:
      "Clean and dry paper waste such as newspapers, cardboard and office paper, recycled into new paper and board.",
    image: illustration("📄", "#d97706", "#fbbf24"),
    pricePerKg: 12,
    acceptedExamples: [
      "Newspapers",
      "Cardboard boxes",
      "Office paper",
      "Magazines",
      "Books",
    ],
  },
  {
    name: "Glass",
    description:
      "Glass bottles and jars that can be melted down and reused again and again without losing quality.",
    image: illustration("🍾", "#0f766e", "#5eead4"),
    pricePerKg: 8,
    acceptedExamples: [
      "Beverage bottles",
      "Food jars",
      "Perfume bottles",
      "Glass containers",
    ],
  },
  {
    name: "Metal",
    description:
      "Aluminium, steel and other metal scrap, one of the most valuable materials to recycle.",
    image: illustration("🥫", "#475569", "#94a3b8"),
    pricePerKg: 40,
    acceptedExamples: [
      "Aluminium cans",
      "Tin cans",
      "Iron scrap",
      "Copper wire",
      "Kitchen utensils",
    ],
  },
  {
    name: "Organic",
    description:
      "Kitchen and garden waste that is turned into compost instead of ending up in a landfill.",
    image: illustration("🍃", "#15803d", "#86efac"),
    pricePerKg: 5,
    acceptedExamples: [
      "Vegetable peels",
      "Fruit waste",
      "Leaves",
      "Garden trimmings",
      "Tea leaves",
    ],
  },
  {
    name: "E-waste",
    description:
      "Old and broken electronics. Their metals and parts are recovered safely and harmful materials are handled properly.",
    image: illustration("🔌", "#7c3aed", "#c4b5fd"),
    pricePerKg: 60,
    acceptedExamples: [
      "Old phones",
      "Chargers and cables",
      "Keyboards",
      "Batteries",
      "Small appliances",
    ],
  },
];

const areas = [
  {
    name: "Agrabad",
    city: "Chattogram",
    description: "Agrabad commercial area and nearby residential blocks.",
  },
  {
    name: "Nasirabad",
    city: "Chattogram",
    description: "Nasirabad housing area and surrounding neighbourhoods.",
  },
  {
    name: "GEC Circle",
    city: "Chattogram",
    description: "GEC Circle, Khulshi and nearby areas.",
  },
  {
    name: "Dhanmondi",
    city: "Dhaka",
    description: "Dhanmondi residential and commercial area.",
  },
  {
    name: "Gulshan",
    city: "Dhaka",
    description: "Gulshan 1 and 2 and Banani nearby.",
  },
  {
    name: "Mirpur",
    city: "Dhaka",
    description: "Mirpur DOHS and surrounding sections.",
  },
];

const centers = [
  { name: "GreenCycle Plastic Recycling", address: "Tejgaon, Dhaka" },
  { name: "EcoPaper Mills", address: "Agrabad, Chattogram" },
  { name: "MetalWorks Recovery", address: "Gazipur Sadar, Gazipur" },
  { name: "Glass Renew Center", address: "Savar, Dhaka" },
];

await connectDB();

for (const category of categories) {
  await Category.updateOne(
    { name: category.name },
    { $set: { ...category, isActive: true } },
    { upsert: true },
  );
}

for (const area of areas) {
  await Area.updateOne(
    { name: area.name, city: area.city },
    { $setOnInsert: { ...area, isActive: true } },
    { upsert: true },
  );
}

for (const center of centers) {
  await RecyclingCenter.updateOne(
    { name: center.name },
    { $setOnInsert: { ...center, isActive: true } },
    { upsert: true },
  );
}

console.log(
  `Seeded ${categories.length} categories, ${areas.length} areas, ${centers.length} recycling centers`,
);
await mongoose.disconnect();
