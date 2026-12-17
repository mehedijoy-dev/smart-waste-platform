import { redirect } from "next/navigation";
import { dashboardPath, getSession, type Role } from "@/lib/session";

export const instant = false;

export default async function AuthRedirect() {
  const session = await getSession();
  if (!session) redirect("/login");
  redirect(dashboardPath[session.user.role as Role] ?? "/dashboard");
}
