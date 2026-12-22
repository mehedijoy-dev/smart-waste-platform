import dns from "node:dns";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

if (process.env.NODE_ENV !== "production") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("Missing MONGODB_URI");
}

const globalForAuthMongo = globalThis as unknown as {
  _authMongoClient?: MongoClient;
};

const client = globalForAuthMongo._authMongoClient ?? new MongoClient(uri);

if (!globalForAuthMongo._authMongoClient) {
  globalForAuthMongo._authMongoClient = client;
}

const db = client.db("smartwaste");

export const auth = betterAuth({
  database: mongodbAdapter(db),
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "customer", input: false },
      isActive: { type: "boolean", defaultValue: true, input: false },
      phone: { type: "string", required: false },
    },
  },
  plugins: [jwt(), nextCookies()],
});
