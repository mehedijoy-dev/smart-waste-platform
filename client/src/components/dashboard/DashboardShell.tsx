"use client";

import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  type LucideIcon,
  LogOut,
  MapPin,
  Menu,
  PackagePlus,
  Recycle,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NotificationBell } from "@/components/NotificationBell";
import { authClient } from "@/lib/auth-client";

type Role = "customer" | "operator" | "admin";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const NAV: Record<Role, NavItem[]> = {
  admin: [
    {
      href: "/admin/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    { href: "/admin/categories", label: "Categories", icon: Recycle },
    { href: "/admin/areas", label: "Areas", icon: MapPin },
    { href: "/admin/operators", label: "Operators", icon: Users },
    { href: "/admin/requests", label: "Requests", icon: ClipboardList },
    { href: "/admin/profile", label: "Profile", icon: User },
  ],
  operator: [
    {
      href: "/operator/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/operator/requests",
      label: "Assigned Requests",
      icon: ClipboardList,
    },
    { href: "/operator/recycling", label: "Recycling", icon: Recycle },
    { href: "/operator/profile", label: "Profile", icon: User },
  ],
  customer: [
    {
      href: "/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/dashboard/request-pickup",
      label: "Request Pickup",
      icon: PackagePlus,
    },
    { href: "/dashboard/requests", label: "My Requests", icon: ClipboardList },
    { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
};

const PROFILE_HREF: Record<Role, string> = {
  admin: "/admin/profile",
  operator: "/operator/profile",
  customer: "/dashboard/profile",
};

const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin Panel",
  operator: "Operator Panel",
  customer: "Customer Dashboard",
};

interface Props {
  role: Role;
  user: { name: string; email: string; image?: string | null };
  children: React.ReactNode;
}

export default function DashboardShell({ role, user, children }: Props) {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLInputElement>(null);

  const isActive = (item: NavItem) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(item.href + "/");

  function closeDrawer() {
    if (drawerRef.current) drawerRef.current.checked = false;
    const active = document.activeElement as HTMLElement | null;
    if (active?.closest(".dropdown")) {
      active.blur();
    }
  }

  useEffect(() => {
    closeDrawer();
  }, [pathname]);

  function logout() {
    closeDrawer();
    authClient.signOut({
      fetchOptions: { onSuccess: () => window.location.assign("/login") },
    });
  }

  return (
    <div className="drawer lg:drawer-open">
      <input
        id="dashboard-drawer"
        type="checkbox"
        className="drawer-toggle"
        ref={drawerRef}
      />

      <div className="drawer-content flex min-h-dvh flex-col bg-base-200">
        <header className="navbar sticky top-0 z-20 border-b border-base-300 bg-base-100 px-4">
          <div className="flex-none lg:hidden">
            <label
              htmlFor="dashboard-drawer"
              className="btn btn-ghost btn-square"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </label>
          </div>
          <div className="flex-1 px-2 font-semibold">{ROLE_LABEL[role]}</div>

          <div className="flex items-center gap-2">
            <NotificationBell />

            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="btn btn-ghost btn-circle avatar avatar-placeholder"
              >
                {user.image ? (
                  <div className="w-10 rounded-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={user.image} alt={user.name} />
                  </div>
                ) : (
                  <div className="w-10 rounded-full bg-primary text-primary-content">
                    <span>{user.name.charAt(0).toUpperCase()}</span>
                  </div>
                )}
              </div>
              <ul
                tabIndex={0}
                className="menu dropdown-content z-40 mt-3 w-60 rounded-box bg-base-100 p-2 shadow"
              >
                <li className="px-3 py-2">
                  <span className="block font-semibold">{user.name}</span>
                  <span className="block text-xs opacity-70">{user.email}</span>
                </li>
                <li>
                  <Link href={PROFILE_HREF[role]} onClick={closeDrawer}>
                    <User size={16} /> Profile
                  </Link>
                </li>
                <li>
                  <button type="button" onClick={logout}>
                    <LogOut size={16} /> Logout
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      <div className="drawer-side z-30">
        <label
          htmlFor="dashboard-drawer"
          aria-label="Close menu"
          className="drawer-overlay"
        />
        <aside className="flex min-h-full w-64 flex-col bg-secondary p-4 text-secondary-content">
          <Link
            href="/"
            onClick={closeDrawer}
            className="mb-6 flex items-center gap-2 px-2 text-xl font-bold"
          >
            <Recycle className="text-accent" /> EcoCollect
          </Link>
          <ul className="space-y-1">
            {NAV[role].map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeDrawer}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive(item)
                        ? "bg-primary text-primary-content"
                        : "hover:bg-white/10"
                    }`}
                  >
                    <Icon size={18} /> {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
