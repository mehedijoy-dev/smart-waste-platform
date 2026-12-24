"use client";

import { LogOut, Menu, Recycle, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

const DASHBOARD = {
  customer: "/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
} as const;

const PROFILE = {
  customer: "/dashboard/profile",
  operator: "/operator/profile",
  admin: "/admin/profile",
} as const;

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const rawRole = session?.user.role;
  const role: keyof typeof DASHBOARD =
    rawRole === "operator" || rawRole === "admin" ? rawRole : "customer";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  function logout() {
    authClient.signOut({
      fetchOptions: { onSuccess: () => router.push("/login") },
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-base-300/90 bg-base-100/95 backdrop-blur">
      <div className="navbar mx-auto max-w-7xl px-4 sm:px-6">
        <div className="navbar-start">
          <div className="dropdown lg:hidden">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-square text-[#0F241D]"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </div>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-3 w-56 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-sm"
            >
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`rounded-xl ${
                      isActive(link.href)
                        ? "bg-[#F4F7F5] font-semibold text-[#0F766E]"
                        : "text-[#0F241D]"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0F241D] sm:text-xl"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F766E] text-white">
              <Recycle size={19} />
            </span>
            EcoCollect
          </Link>
        </div>

        <nav className="navbar-center hidden lg:flex">
          <ul className="flex items-center gap-1 rounded-full border border-base-300/80 bg-[#F4F7F5] p-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`inline-flex rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    isActive(link.href)
                      ? "bg-base-100 font-semibold text-[#0F766E] shadow-xs"
                      : "text-[#0F241D]/80 hover:text-[#0F241D]"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar-end gap-2">
          {isPending ? (
            <div className="skeleton h-9 w-28 rounded-xl" />
          ) : !session ? (
            <>
              <Link
                href="/login"
                className="btn btn-ghost btn-sm text-[#0F241D] hover:bg-[#F4F7F5] sm:btn-md"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="btn btn-sm border-0 bg-[#0F766E] text-white hover:bg-[#0B5D57] sm:btn-md"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <Link
                href={DASHBOARD[role]}
                className="btn btn-outline btn-sm hidden border-base-300 text-[#0F241D] hover:border-[#0F766E] hover:bg-[#F4F7F5] sm:inline-flex"
              >
                Dashboard
              </Link>
              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  className="btn btn-ghost btn-circle avatar avatar-placeholder border border-base-300"
                >
                  {session.user.image ? (
                    <div className="w-10 rounded-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={session.user.image} alt={session.user.name} />
                    </div>
                  ) : (
                    <div className="w-10 rounded-full bg-[#0F766E] text-sm font-semibold text-white">
                      <span>{session.user.name.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>
                <ul
                  tabIndex={0}
                  className="menu dropdown-content z-50 mt-3 w-64 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-sm"
                >
                  <li className="border-b border-base-300/70 px-3 py-2.5">
                    <span className="block font-semibold text-[#0F241D]">
                      {session.user.name}
                    </span>
                    <span className="block truncate text-xs text-[#0F241D]/65">
                      {session.user.email}
                    </span>
                  </li>
                  <li className="mt-1">
                    <Link href={DASHBOARD[role]} className="rounded-xl">
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href={PROFILE[role]} className="rounded-xl">
                      <User size={16} /> Profile
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={logout}
                      className="rounded-xl text-error hover:bg-error/10"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
