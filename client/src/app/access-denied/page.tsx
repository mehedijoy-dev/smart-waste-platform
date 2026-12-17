import Link from "next/link";

export default function AccessDenied() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-4xl font-bold">Access Denied</h1>
      <p className="max-w-md opacity-70">
        You do not have permission to view this page.
      </p>
      <Link href="/auth-redirect" className="btn btn-primary">
        Go to my dashboard
      </Link>
    </main>
  );
}
