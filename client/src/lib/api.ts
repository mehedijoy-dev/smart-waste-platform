import { authClient } from "./auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const { data, error } = await authClient.token();
  if (error) {
    console.warn("[apiFetch] authClient.token() failed:", error);
  }

  const headers = new Headers(options.headers);
  if (data?.token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${data.token}`);
  }
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const res = await fetch(`${API_URL}${normalizedPath}`, {
    credentials: "include",
    ...options,
    headers,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json as T;
}
