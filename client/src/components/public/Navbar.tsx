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

  const role = (session?.user.role ?? "customer") as keyof typeof DASHBOARD;
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  function logout() {
    authClient.signOut({
      fetchOptions: { onSuccess: () => router.push("/login") },
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/90 backdrop-blur">
      <div className="navbar mx-auto max-w-7xl px-4">
        <div className="navbar-start">
          <div className="dropdown lg:hidden">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-square"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </div>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-3 w-56 rounded-box bg-base-100 p-2 shadow"
            >
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={
                      isActive(link.href) ? "font-semibold text-primary" : ""
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <span className="rounded-lg bg-primary p-1.5 text-primary-content">
              <Recycle size={20} />
            </span>
            EcoCollect
          </Link>
        </div>

        <nav className="navbar-center hidden lg:flex">
          <ul className="flex items-center gap-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition hover:bg-base-200 ${
                    isActive(link.href) ? "text-primary" : ""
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
            <div className="skeleton h-9 w-28" />
          ) : !session ? (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm sm:btn-md">
                Login
              </Link>
              <Link
                href="/register"
                className="btn btn-primary btn-sm sm:btn-md"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <Link
                href={DASHBOARD[role]}
                className="btn btn-outline btn-sm hidden sm:inline-flex"
              >
                Dashboard
              </Link>
              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  className="btn btn-ghost btn-circle avatar avatar-placeholder"
                >
                  {session.user.image ? (
                    <div className="w-10 rounded-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={session.user.image} alt={session.user.name} />
                    </div>
                  ) : (
                    <div className="w-10 rounded-full bg-primary text-primary-content">
                      <span>{session.user.name.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>
                <ul
                  tabIndex={0}
                  className="menu dropdown-content z-50 mt-3 w-60 rounded-box bg-base-100 p-2 shadow"
                >
                  <li className="px-3 py-2">
                    <span className="block font-semibold">
                      {session.user.name}
                    </span>
                    <span className="block text-xs opacity-70">
                      {session.user.email}
                    </span>
                  </li>
                  <li>
                    <Link href={DASHBOARD[role]}>Dashboard</Link>
                  </li>
                  <li>
                    <Link href={PROFILE[role]}>
                      <User size={16} /> Profile
                    </Link>
                  </li>
                  <li>
                    <button onClick={logout}>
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
