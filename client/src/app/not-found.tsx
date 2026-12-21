import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-base-100 px-4 text-center">
      <p className="text-7xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="max-w-md opacity-70">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link href="/" className="btn btn-primary mt-2">
        Back to home
      </Link>
    </main>
  );
}
