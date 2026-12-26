import { redirect } from "next/navigation";
import Navbar from "@/components/public/Navbar";
import Footer from "@/components/public/Footer";
import { dashboardPath, getSession, type Role } from "@/lib/session";

export const instant = false;

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (session) {
    redirect(dashboardPath[session.user.role as Role] ?? "/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#080E0A] text-white">
      <Navbar />

      <main className="relative flex flex-1 flex-col items-center justify-center overflow-x-clip px-4 py-10 sm:py-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-[#A3E635]/10 blur-3xl"
        />

        <div className="relative w-full max-w-5xl">{children}</div>
      </main>

      <Footer />
    </div>
  );
}
