import "dotenv/config";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before seeding.");
}
await connectDB();
const email = process.env.ADMIN_EMAIL.toLowerCase();
const existing = await User.findOne({ email });
if (existing) {
  existing.role = "admin";
  existing.name = process.env.ADMIN_NAME || existing.name;
  existing.password = process.env.ADMIN_PASSWORD;
  await existing.save();
  console.log(`Administrator updated: ${email}`);
} else {
  await User.create({
    name: process.env.ADMIN_NAME || "EasyGov Administrator",
    email,
    password: process.env.ADMIN_PASSWORD,
    role: "admin"
  });
  console.log(`Administrator created: ${email}`);
}
process.exit(0);
