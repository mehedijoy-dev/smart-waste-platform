"use client";

import { ArrowRight, LogOut, Menu, Recycle, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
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
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    const active = document.activeElement as HTMLElement | null;
    if (active?.closest(".dropdown")) {
      active.blur();
    }
  }, [pathname]);

  const rawRole = session?.user.role;
  const role: keyof typeof DASHBOARD =
    rawRole === "operator" || rawRole === "admin" ? rawRole : "customer";

  const userInitial = (
    session?.user.name?.trim() ||
    session?.user.email?.trim() ||
    "U"
  )
    .charAt(0)
    .toUpperCase();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  function logout() {
    authClient.signOut({
      fetchOptions: {
        onSuccess: () => window.location.assign("/login"),
      },
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#091310]/85 text-white backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* Left: Mobile menu + Brand */}
        <div className="flex min-w-0 shrink-0 items-center gap-1 sm:gap-2.5 lg:justify-self-start">
          <div className="dropdown lg:hidden">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-square h-9 w-9 min-h-0 text-white"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </div>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-3 w-60 rounded-2xl border border-white/15 bg-[#111c14] p-2 text-white shadow-xl"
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

          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-content sm:h-9 sm:w-9">
              <Recycle size={18} />
            </span>
            <span className="text-base font-bold tracking-tight text-white sm:text-xl">
              Eco<span className="text-primary">Collect</span>
            </span>
          </Link>
        </div>

        {/* Center: Desktop nav links */}
        <nav className="hidden items-center lg:flex lg:justify-self-center">
          <ul className="flex items-center gap-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`inline-flex whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive(link.href)
                      ? "font-semibold text-primary"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right: Search + Auth */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:justify-self-end">
          <Link
            href="/waste-categories"
            aria-label="Search waste categories"
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-white text-[#111c14] transition hover:bg-primary md:inline-flex"
          >
            <Search size={16} />
          </Link>

          {isPending ? (
            <div className="skeleton h-9 w-24 rounded-full bg-white/15 sm:h-10 sm:w-28" />
          ) : !session ? (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center whitespace-nowrap rounded-full border border-white/25 bg-white px-3 text-xs font-semibold text-[#111c14] transition hover:bg-white/90 sm:h-10 sm:px-5 sm:text-sm"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-primary px-3 text-xs font-semibold text-primary-content transition hover:bg-accent hover:text-accent-content sm:h-10 sm:gap-1.5 sm:px-5 sm:text-sm"
              >
                <span>Register</span>
                <ArrowRight
                  size={14}
                  className="shrink-0 sm:h-[15px] sm:w-[15px]"
                />
              </Link>
            </>
          ) : (
            <>
              <Link
                href={DASHBOARD[role]}
                className="hidden h-10 items-center whitespace-nowrap rounded-full bg-white px-4 text-xs font-semibold text-[#111c14] transition hover:bg-primary sm:inline-flex"
              >
                Dashboard
              </Link>
              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  className="btn btn-ghost btn-circle avatar avatar-placeholder h-10 w-10 min-h-0 border border-white/20"
                >
                  {session.user.image ? (
                    <div className="w-10 rounded-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={session.user.image} alt={session.user.name} />
                    </div>
                  ) : (
                    <div className="w-10 rounded-full bg-primary text-sm font-bold text-primary-content">
                      <span>{userInitial}</span>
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
                      type="button"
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
