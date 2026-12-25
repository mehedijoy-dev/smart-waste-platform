"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function RequestPickupButton({
  className = "group btn border-0 bg-[#A3E635] font-semibold text-[#111C14] hover:bg-[#BEF264]",
  label = "Request Waste Pickup",
  showArrow = true,
  children,
}: {
  className?: string;
  label?: string;
  showArrow?: boolean;
  children?: React.ReactNode;
}) {
  const { data: session } = authClient.useSession();
  const role = session?.user?.role;

  const href = !session
    ? "/login"
    : role === "admin"
      ? "/admin/dashboard"
      : role === "operator"
        ? "/operator/dashboard"
        : "/dashboard/request-pickup";

  return (
    <Link href={href} className={className}>
      {children ?? (
        <>
          <span>{label}</span>
          {showArrow && <ArrowUpRight className="h-4 w-4 arrow-tilt" />}
        </>
      )}
    </Link>
  );
}
