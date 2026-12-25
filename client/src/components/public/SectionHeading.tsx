export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  const isLeft = align === "left";

  return (
    <div
      className={`max-w-2xl ${isLeft ? "text-left" : "mx-auto text-center"}`}
    >
      <div
        className={`inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#3F6212] ${
          isLeft ? "" : "justify-center"
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
        {eyebrow}
      </div>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111C14] sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2.5 text-sm leading-relaxed text-[#111C14]/70 sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
