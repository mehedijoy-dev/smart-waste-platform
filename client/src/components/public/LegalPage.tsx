import Link from "next/link";

export default function LegalPage({
  title,
  sections,
}: {
  title: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="min-h-[70vh] bg-[#F7F9F5] py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Editorial Dark Header */}
        <div className="relative overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#A3E635]/15 blur-3xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
              Legal &amp; Compliance
            </div>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/75">
              Last updated: December 2026
            </span>
          </div>

          <h1 className="relative mt-4 break-words text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
            Transparent platform terms, data handling practices, and operational
            guidelines for EcoCollect users.
          </p>
        </div>

        {/* Sections */}
        <div className="mt-6 space-y-4">
          {sections.map((section, idx) => (
            <section
              key={section.heading}
              className="rounded-3xl border border-[#DCE4D7] bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[#111C14]/30 active:-translate-y-0.5 active:border-[#111C14]/30 sm:p-7"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111C14] text-xs font-bold tabular-nums text-[#A3E635]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-lg font-bold tracking-tight text-[#111C14]">
                    {section.heading}
                  </h2>
                  <p className="mt-2 break-words text-sm leading-relaxed text-[#111C14]/75 sm:text-[15px]">
                    {section.body}
                  </p>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Bottom Reference Bar */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#DCE4D7] bg-[#EEF3EA] px-6 py-4 text-sm text-[#111C14]/80 sm:flex-row sm:items-center">
          <span>Questions about pickups, billing, or compliance?</span>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-[#111C14]">
            <Link
              href="/waste-categories"
              className="whitespace-nowrap transition hover:text-[#3F6212] active:text-[#3F6212]"
            >
              Categories
            </Link>
            <Link
              href="/services"
              className="whitespace-nowrap transition hover:text-[#3F6212] active:text-[#3F6212]"
            >
              Services
            </Link>
            <Link
              href="/"
              className="whitespace-nowrap transition hover:text-[#3F6212] active:text-[#3F6212]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
