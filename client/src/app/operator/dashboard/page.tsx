import LogoutButton from "@/components/LogoutButton";
import { getSession } from "@/lib/session";

export const instant = false;

export default async function OperatorDashboard() {
  const session = await getSession();
  return (
    <main className="p-10">
      <h1 className="text-3xl font-bold">Operator Dashboard</h1>
      <p className="mt-2">
        Logged in as {session?.user.name} ({session?.user.role})
      </p>
      <div className="mt-4">
        <LogoutButton />
      </div>
    </main>
  );
}
