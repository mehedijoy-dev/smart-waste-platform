"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function RequestPickupButton({
  className = "btn border-0 bg-[#0F766E] text-white hover:bg-[#0B5D57]",
  children = "Request Waste Pickup",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const { data: session } = authClient.useSession();
  const role = session?.user.role;

  const href = !session
    ? "/login"
    : role === "admin"
      ? "/admin/dashboard"
      : role === "operator"
        ? "/operator/dashboard"
        : "/dashboard/request-pickup";

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
