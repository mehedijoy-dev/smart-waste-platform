import DashboardShell from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/session";

export const instant = false;

export default async function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole("operator");
  return (
    <DashboardShell
      role="operator"
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
      }}
    >
      {children}
    </DashboardShell>
  );
}
