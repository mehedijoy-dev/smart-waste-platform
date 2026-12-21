"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-base-100 px-4 text-center">
      <p className="text-7xl font-bold text-error">500</p>
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="max-w-md opacity-70">
        An unexpected error happened on our side. Please try again in a moment.
      </p>
      <div className="mt-2 flex gap-3">
        <button className="btn btn-primary" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn btn-outline">
          Back to home
        </Link>
      </div>
    </main>
  );
}
