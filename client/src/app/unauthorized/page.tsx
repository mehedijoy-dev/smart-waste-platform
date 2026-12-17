import Link from "next/link";

export default function Unauthorized() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-4xl font-bold">Unauthorized</h1>
      <p className="max-w-md opacity-70">
        Your account is not active. Please contact the administrator.
      </p>
      <Link href="/login" className="btn btn-primary">
        Back to login
      </Link>
    </main>
  );
}
