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
  return betterAuth({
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
      .catch(async () => {
        globalForAuthMongo._authMongoConnectPromise = undefined;
        globalForAuthMongo._authMongoClient = undefined;
        globalForAuthMongo._betterAuthInstance = undefined;
        throw new Error("Failed to connect Better Auth MongoClient");
      });
  }

  return globalForAuthMongo._authMongoConnectPromise;
}

export function getAuth(): AuthInstance {
  if (!globalForAuthMongo._authMongoClient) {
    globalForAuthMongo._authMongoClient = createClient();
  }
  if (!globalForAuthMongo._betterAuthInstance) {
    globalForAuthMongo._betterAuthInstance = createBetterAuth(
      globalForAuthMongo._authMongoClient,
    );
  }
  return globalForAuthMongo._betterAuthInstance;
}

export const auth = getAuth();
