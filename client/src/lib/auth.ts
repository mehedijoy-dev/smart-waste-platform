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

type AuthInstance = ReturnType<typeof createBetterAuth>;

const globalForAuthMongo = globalThis as unknown as {
  _authMongoClient?: MongoClient;
  _authMongoConnectPromise?: Promise<MongoClient>;
  _betterAuthInstance?: AuthInstance;
};

function createClient() {
  return new MongoClient(uri!, {
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });
}

function createBetterAuth(client: MongoClient) {
  const db = client.db("smartwaste");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL;

  const trustedOrigins = Array.from(
    new Set(
      [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        appUrl,
        process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : undefined,
      ].filter((v): v is string => Boolean(v)),
    ),
  );

  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || appUrl || "http://localhost:3000",
    trustedOrigins,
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
}

export async function getAuthMongoClient(
  forceReconnect = false,
): Promise<MongoClient> {
  if (forceReconnect) {
    try {
      await globalForAuthMongo._authMongoClient?.close();
    } catch {
      // ignore close errors on dead topology
    }
    globalForAuthMongo._authMongoClient = undefined;
    globalForAuthMongo._authMongoConnectPromise = undefined;
    globalForAuthMongo._betterAuthInstance = undefined;
  }

  let client = globalForAuthMongo._authMongoClient;
  const topology = (
    client as unknown as { topology?: { isDestroyed?: () => boolean } }
  )?.topology;

  if (!client || topology?.isDestroyed?.()) {
    client = createClient();
    globalForAuthMongo._authMongoClient = client;
    globalForAuthMongo._authMongoConnectPromise = undefined;
    globalForAuthMongo._betterAuthInstance = undefined;
  }

  if (!globalForAuthMongo._authMongoConnectPromise) {
    globalForAuthMongo._authMongoConnectPromise = client
      .connect()
      .then(() => client!)
      .catch(async (err) => {
        console.error("[auth-mongo] connect failed:", err);
        globalForAuthMongo._authMongoConnectPromise = undefined;
        globalForAuthMongo._authMongoClient = undefined;
        globalForAuthMongo._betterAuthInstance = undefined;
        throw err;
      });
  }

  return globalForAuthMongo._authMongoConnectPromise;
}

export async function getAuth(): Promise<AuthInstance> {
  const client = await getAuthMongoClient(false);
  if (!globalForAuthMongo._betterAuthInstance) {
    globalForAuthMongo._betterAuthInstance = createBetterAuth(client);
  }
  return globalForAuthMongo._betterAuthInstance;
}
