"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Cpu,
  FileText,
  Leaf,
  Layers,
  Package,
  Recycle,
  ShieldAlert,
  Wine,
  Wrench,
} from "lucide-react";
import { useCategories } from "@/lib/use-categories";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

function formatRate(category: {
  pricePerKg?: number;
  ratePerKg?: number;
  unitPrice?: number;
}) {
  const rate = category.pricePerKg ?? category.ratePerKg ?? category.unitPrice;
  if (typeof rate !== "number" || Number.isNaN(rate)) return null;
  return `৳${rate}/kg`;
}

function CategoryFallbackIcon({ name }: { name: string }) {
  const key = name.toLowerCase();
  if (key.includes("e-waste") || key.includes("electronic")) {
    return <Cpu className="h-7 w-7 text-primary" />;
  }
  if (key.includes("glass")) return <Wine className="h-7 w-7 text-primary" />;
  if (key.includes("metal")) return <Wrench className="h-7 w-7 text-primary" />;
  if (key.includes("organic") || key.includes("compost")) {
    return <Leaf className="h-7 w-7 text-primary" />;
  }
  if (key.includes("paper") || key.includes("card")) {
    return <FileText className="h-7 w-7 text-primary" />;
  }
  if (key.includes("plastic")) {
    return <Package className="h-7 w-7 text-primary" />;
  }
  return <Recycle className="h-7 w-7 text-primary" />;
}

function CategoryMedia({
  src,
  alt,
  rateLabel,
}: {
  src?: string;
  alt: string;
  rateLabel: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div className="relative h-44 w-full overflow-hidden border-b border-base-300/70 bg-[#EAF1EC]">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F4F7F5] via-[#EAF1EC] to-[#DCE8E2]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-base-100">
            <CategoryFallbackIcon name={alt} />
          </div>
        </div>
      )}

      {rateLabel && (
        <span className="absolute right-3 top-3 rounded-full border border-base-300 bg-base-100/95 px-3 py-1 text-xs font-semibold tabular-nums text-[#0F241D]">
          {rateLabel}
        </span>
      )}
    </div>
  );
}

export default function CategoriesSection() {
  const { categories, loading, error } = useCategories();

  return (
    <section className="bg-[#F4F7F5] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            eyebrow="What we collect"
            title="Waste categories we accept"
            subtitle="Choose from verified streams below. Per-kilogram pricing stays visible before you confirm pickup."
          />
          <Link
            href="/waste-categories"
            className="btn btn-outline btn-sm mt-5 border-base-300 bg-base-100 text-[#0F241D] hover:border-[#0F766E] hover:bg-[#0F766E]/5"
          >
            View all categories
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
              >
                <div className="skeleton h-44 w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-5 w-1/2" />
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-4 w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-base-300 bg-base-100 px-6 py-12 text-center">
            <ShieldAlert className="h-7 w-7 text-error" />
            <p className="mt-3 text-sm font-semibold text-[#0F241D]">
              Could not load waste categories
            </p>
            <p className="mt-1 text-xs text-base-content/65">
              Please refresh or try again in a moment.
            </p>
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-base-300 bg-base-100 px-6 py-12 text-center">
            <Layers className="h-7 w-7 text-[#0F766E]" />
            <p className="mt-3 text-sm font-semibold text-[#0F241D]">
              No active waste categories yet
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category, i) => {
              const rateLabel = formatRate(category);

              return (
                <Reveal key={category._id} delay={i * 0.05}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 transition hover:border-[#0F766E]/60">
                    <CategoryMedia
                      src={category.image}
                      alt={category.name}
                      rateLabel={rateLabel}
                    />

                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-semibold text-[#0F241D]">
                        {category.name}
                      </h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-base-content/70">
                        {category.description}
                      </p>
                      <Link
                        href={`/waste-categories?open=${category._id}`}
                        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0F766E] hover:underline"
                      >
                        Learn more
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
