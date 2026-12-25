import { ArrowRight, ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function AccessDenied() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#080E0A] px-4 py-12 text-center text-white">
      {/* Subtle ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 left-1/2 h-72 w-[38rem] -translate-x-1/2 rounded-full bg-[#A3E635]/10 blur-3xl"
      />

      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#1F3124] bg-[#0B120D] p-8 shadow-2xl sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A3E635]/25 bg-[#111C14] text-[#A3E635]">
          <ShieldAlert className="h-7 w-7" />
        </div>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#1F3124] bg-[#111C14] px-3 py-1 font-mono text-[11px] font-bold tracking-[0.2em] text-[#A3E635] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
          403 Forbidden
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Access Denied
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-white/65">
          You do not have permission to view this page. Switch back to your
          assigned workspace to continue.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/auth-redirect"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#A3E635] px-5 text-sm font-bold text-[#111C14] transition hover:bg-[#BEF264]"
          >
            <span>Go to my dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/20 px-5 text-sm font-semibold text-white/85 transition hover:border-[#A3E635]/60 hover:bg-white/5 hover:text-white"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
