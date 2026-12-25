"use client";

import { ArrowRight, LogOut, Menu, Recycle, User } from "lucide-react";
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
    <header className="sticky top-0 z-40 bg-base-100/95 backdrop-blur-md">
      <div className="navbar mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="navbar-start">
          <div className="dropdown lg:hidden">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-square text-base-content"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </div>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-3 w-56 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-lg"
            >
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`rounded-full px-4 ${
                      isActive(link.href)
                        ? "bg-primary font-semibold text-primary-content"
                        : "text-base-content/80 hover:bg-base-200"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-content">
              <Recycle size={20} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-lg font-bold tracking-tight text-base-content sm:text-xl">
                EcoCollect
              </span>
              <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-base-content/50">
                Smart Recycling
              </span>
            </span>
          </Link>
        </div>

        <nav className="navbar-center hidden lg:flex">
          <ul className="flex items-center gap-1.5">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`inline-flex rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    isActive(link.href)
                      ? "bg-primary font-semibold text-primary-content"
                      : "text-base-content/75 hover:bg-base-200 hover:text-base-content"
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
            <div className="skeleton h-10 w-32 rounded-full" />
          ) : !session ? (
            <>
              <Link
                href="/login"
                className="btn btn-ghost btn-sm rounded-full text-base-content/80 hover:bg-base-200 hover:text-base-content sm:btn-md"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="btn btn-neutral btn-sm rounded-full px-5 text-neutral-content hover:bg-base-content/85 sm:btn-md"
              >
                Register
                <ArrowRight size={15} />
              </Link>
            </>
          ) : (
            <>
              <Link
                href={DASHBOARD[role]}
                className="btn btn-neutral btn-sm hidden rounded-full px-5 text-neutral-content hover:bg-base-content/85 sm:inline-flex"
              >
                Dashboard
                <ArrowRight size={15} />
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
                    <div className="w-10 rounded-full bg-primary text-sm font-bold text-primary-content">
                      <span>{session.user.name.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>
                <ul
                  tabIndex={0}
                  className="menu dropdown-content z-50 mt-3 w-64 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-lg"
                >
                  <li className="border-b border-base-300/70 px-3 py-2.5">
                    <span className="block font-semibold text-base-content">
                      {session.user.name}
                    </span>
                    <span className="block truncate text-xs text-base-content/60">
                      {session.user.email}
                    </span>
                  </li>
                  <li className="mt-1">
                    <Link
                      href={DASHBOARD[role]}
                      className="rounded-xl text-base-content hover:bg-base-200"
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={PROFILE[role]}
                      className="rounded-xl text-base-content hover:bg-base-200"
                    >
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
