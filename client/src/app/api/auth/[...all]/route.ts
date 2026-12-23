import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

let cachedHandlers: ReturnType<typeof toNextJsHandler> | null = null;

async function getHandlers() {
  const authInstance = await getAuth();
  if (!cachedHandlers) {
    cachedHandlers = toNextJsHandler(authInstance);
  }
  return cachedHandlers;
}

export async function GET(request: Request) {
  const { GET: handleGet } = await getHandlers();
  return handleGet(request);
}

export async function POST(request: Request) {
  const { POST: handlePost } = await getHandlers();
  return handlePost(request);
}
