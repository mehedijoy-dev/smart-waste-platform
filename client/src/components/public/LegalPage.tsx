export default function LegalPage({
  title,
  sections,
}: {
  title: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-2 text-sm opacity-60">Last updated: December 2026</p>
      <div className="mt-8 space-y-6">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-semibold">{section.heading}</h2>
            <p className="mt-2 opacity-80">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
