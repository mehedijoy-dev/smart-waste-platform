import type { Metadata } from "next";
import CategoryExplorer from "@/components/public/CategoryExplorer";

export const metadata: Metadata = { title: "Waste categories | EcoCollect" };

export default function WasteCategoriesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-[#1F3124] bg-[#111C14] py-16 text-center text-white sm:py-22">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[38rem] -translate-x-1/2 rounded-full bg-[#A3E635]/15 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] text-[#A3E635] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
            Collection &amp; Pricing
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Waste categories
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
            See what we collect, what each category accepts and the price per
            kilogram.
          </p>
        </div>
      </section>

      <div className="bg-[#F7F9F5]">
        <CategoryExplorer />
      </div>
    </>
  );
}
