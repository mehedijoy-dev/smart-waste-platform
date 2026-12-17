import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export type Role = "customer" | "operator" | "admin";

export const dashboardPath: Record<Role, string> = {
  customer: "/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
};

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireRole(role: Role) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.user.isActive === false) redirect("/unauthorized");
  if (session.user.role !== role) redirect("/access-denied");
  return session;
}
