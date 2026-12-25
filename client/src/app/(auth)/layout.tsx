import Link from "next/link";
import { redirect } from "next/navigation";
import { Recycle } from "lucide-react";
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
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#080E0A] px-4 py-10 text-white">
      {/* Subtle ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-[#A3E635]/10 blur-3xl"
      />

      {/* Top Brand Link */}
      <div className="relative mb-6 flex w-full max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white transition hover:opacity-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#A3E635] text-[#111C14]">
            <Recycle className="h-4 w-4" />
          </span>
          <span>EcoCollect</span>
        </Link>

        <Link
          href="/"
          className="text-xs font-medium text-white/60 transition hover:text-[#A3E635]"
        >
          ← Back to home
        </Link>
      </div>

      {/* Split Card Container */}
      <div className="relative w-full max-w-5xl">{children}</div>
    </main>
  );
}
