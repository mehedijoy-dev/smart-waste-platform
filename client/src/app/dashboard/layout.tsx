import ChatWidget from "@/components/ChatWidget";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/session";

export const instant = false;

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole("customer");
  return (
    <DashboardShell
      role="customer"
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
      }}
    >
      {children}
      <ChatWidget />
    </DashboardShell>
  );
}
