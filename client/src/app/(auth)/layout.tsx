import { redirect } from "next/navigation";
import { dashboardPath, getSession, type Role } from "@/lib/session";

export const instant = false;

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (session)
    redirect(dashboardPath[session.user.role as Role] ?? "/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="card w-full max-w-md bg-base-100 shadow-sm">
        <div className="card-body">{children}</div>
      </div>
    </main>
  );
}
