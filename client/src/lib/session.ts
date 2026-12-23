import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth, getAuthMongoClient } from "./auth";

export type Role = "customer" | "operator" | "admin";

export const dashboardPath: Record<Role, string> = {
  customer: "/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
};

function isMongoConnectionError(err: unknown): boolean {
  const msg =
    err instanceof Error
      ? `${err.message} ${String((err as { cause?: unknown }).cause ?? "")}`
      : String(err ?? "");
  return (
    msg.includes("MongoTopologyClosedError") ||
    msg.includes("Topology is closed") ||
    msg.includes("MongoNotConnectedError") ||
    msg.includes("Client must be connected")
  );
}

export async function getSession() {
  const reqHeaders = await headers();

  try {
    const authInstance = await getAuth();
    return await authInstance.api.getSession({ headers: reqHeaders });
  } catch (err) {
    if (isMongoConnectionError(err)) {
      try {
        await getAuthMongoClient(true);
        const authInstance = await getAuth();
        return await authInstance.api.getSession({ headers: reqHeaders });
      } catch (retryErr) {
        console.error("getSession retry failed:", retryErr);
        return null;
      }
    }
    console.error("getSession failed:", err);
    return null;
  }
}

export async function requireRole(role: Role) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.user.isActive === false) redirect("/unauthorized");
  if (session.user.role !== role) redirect("/access-denied");
  return session;
}
