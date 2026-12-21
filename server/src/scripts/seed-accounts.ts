import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";

type Role = "admin" | "operator" | "customer";

interface Account {
  name: string;
  email?: string;
  password?: string;
  phone: string;
  role: Role;
}

const accounts: Account[] = [
  {
    name: process.env.ADMIN_NAME || "EcoCollect Admin",
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    phone: "01700000001",
    role: "admin",
  },
  {
    name: "Demo Operator",
    email: process.env.DEMO_OPERATOR_EMAIL,
    password: process.env.DEMO_OPERATOR_PASSWORD,
    phone: "01700000002",
    role: "operator",
  },
  {
    name: "Demo Customer",
    email: process.env.DEMO_CUSTOMER_EMAIL,
    password: process.env.DEMO_CUSTOMER_PASSWORD,
    phone: "01700000003",
    role: "customer",
  },
];

const origin = process.env.BETTER_AUTH_URL;
if (!origin) {
  console.error("BETTER_AUTH_URL is missing in .env");
  process.exit(1);
}

await connectDB();

for (const account of accounts) {
  if (!account.email || !account.password) {
    console.log(
      `Skipped ${account.role}: email or password is missing in .env`,
    );
    continue;
  }
  const email = account.email.toLowerCase();

  let user = await User.findOne({ email });
  if (!user) {
    const response = await fetch(`${origin}/api/auth/sign-up/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({
        name: account.name,
        email,
        password: account.password,
        phone: account.phone,
      }),
    });
    if (!response.ok) {
      const body = await response.text();
      console.error(`Could not create ${account.role} (${email}):`, body);
      continue;
    }
    user = await User.findOne({ email });
  }
  if (!user) continue;

  await User.updateOne(
    { _id: user._id },
    { $set: { role: account.role, isActive: true, emailVerified: true } },
  );
  await mongoose.connection
    .collection("session")
    .deleteMany({ userId: { $in: [user._id, String(user._id)] } });

  console.log(`Ready: ${account.role} -> ${email}`);
}

await mongoose.disconnect();
