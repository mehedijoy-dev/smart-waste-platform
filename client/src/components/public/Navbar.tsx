"use client";

import { ArrowRight, LogOut, Menu, Recycle, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#091310]/85 text-white backdrop-blur-md">
      <div className="navbar mx-auto max-w-7xl px-4 py-2.5 sm:px-6">
        <div className="navbar-start">
          <div className="dropdown lg:hidden">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-square text-white"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </div>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-3 w-56 rounded-2xl border border-white/15 bg-[#111c14] p-2 text-white shadow-xl"
            >
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`rounded-full px-4 ${
                      isActive(link.href)
                        ? "bg-primary font-semibold text-primary-content"
                        : "text-white/80 hover:bg-white/10"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-content">
              <Recycle size={19} />
            </span>
            <span className="text-lg font-bold tracking-tight text-white sm:text-xl">
              Eco<span className="text-primary">Collect</span>
            </span>
          </Link>
        </div>

        <nav className="navbar-center hidden lg:flex">
          <ul className="flex items-center gap-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`inline-flex rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive(link.href)
                      ? "text-primary font-semibold"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar-end gap-2">
          <Link
            href="/waste-categories"
            aria-label="Search waste categories"
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-white text-[#111c14] transition hover:bg-primary md:inline-flex"
          >
            <Search size={16} />
          </Link>

          {isPending ? (
            <div className="skeleton h-10 w-28 rounded-full bg-white/15" />
          ) : !session ? (
            <>
              <Link
                href="/login"
                className="hidden rounded-full border border-white/25 bg-white px-4 py-2 text-xs font-semibold text-[#111c14] transition hover:bg-white/90 sm:inline-flex"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-content transition hover:bg-accent hover:text-accent-content sm:text-sm"
              >
                Register
                <ArrowRight size={15} />
              </Link>
            </>
          ) : (
            <>
              <Link
                href={DASHBOARD[role]}
                className="hidden rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#111c14] transition hover:bg-primary sm:inline-flex"
              >
                Dashboard
              </Link>
              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  className="btn btn-ghost btn-circle avatar avatar-placeholder border border-white/20"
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
                  className="menu dropdown-content z-50 mt-3 w-64 rounded-2xl border border-white/15 bg-[#111c14] p-2 text-white shadow-xl"
                >
                  <li className="border-b border-white/10 px-3 py-2.5">
                    <span className="block font-semibold">
                      {session.user.name}
                    </span>
                    <span className="block truncate text-xs text-white/60">
                      {session.user.email}
                    </span>
                  </li>
                  <li className="mt-1">
                    <Link
                      href={DASHBOARD[role]}
                      className="rounded-xl hover:bg-white/10"
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={PROFILE[role]}
                      className="rounded-xl hover:bg-white/10"
                    >
                      <User size={16} /> Profile
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={logout}
                      className="rounded-xl text-error hover:bg-error/15"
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
