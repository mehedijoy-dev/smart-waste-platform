export default function LegalPage({
  title,
  sections,
}: {
  title: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="bg-[#F4F7F5] py-14">
      <div className="mx-auto max-w-3xl rounded-2xl border border-base-300 bg-base-100 px-6 py-10 sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E]">
          Legal & Compliance
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0F241D] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-[#0F241D]/60">
          Last updated: December 2026
        </p>
        <div className="mt-8 space-y-6 border-t border-base-300/70 pt-8">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-semibold text-[#0F241D]">
                {section.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#0F241D]/80">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
