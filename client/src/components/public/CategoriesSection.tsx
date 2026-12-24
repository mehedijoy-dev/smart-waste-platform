"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, ShieldAlert } from "lucide-react";
import { useCategories } from "@/lib/use-categories";
import Reveal from "./Reveal";

function formatRate(category: {
  pricePerKg?: number;
  ratePerKg?: number;
  unitPrice?: number;
}) {
  const rate = category.pricePerKg ?? category.ratePerKg ?? category.unitPrice;
  if (typeof rate !== "number" || Number.isNaN(rate)) return null;
  return `৳${rate}/kg`;
}

function CategoryThumb({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#E4ECE7] text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
        {alt}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
    />
  );
}

export default function CategoriesSection() {
  const { categories, loading, error } = useCategories();

  return (
    <section className="bg-base-100 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-base-300/80 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E]">
              What we collect
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F241D] sm:text-4xl">
              Waste categories we accept
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#0F241D]/70">
              Verified streams with per-kilogram rates visible before booking.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="btn btn-outline btn-sm w-fit border-base-300 text-[#0F241D] hover:border-[#0F766E] hover:bg-[#F4F7F5]"
          >
            View all categories
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="skeleton h-64 rounded-3xl border border-base-300"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 flex flex-col items-center rounded-3xl border border-base-300 bg-[#F4F7F5] px-6 py-12 text-center">
            <ShieldAlert className="h-7 w-7 text-error" />
            <p className="mt-3 text-sm font-semibold text-[#0F241D]">
              Could not load waste categories
            </p>
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-3xl border border-base-300 bg-[#F4F7F5] px-6 py-12 text-center">
            <Layers className="h-7 w-7 text-[#0F766E]" />
            <p className="mt-3 text-sm font-semibold text-[#0F241D]">
              No active waste categories yet
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category, i) => {
              const rateLabel = formatRate(category);
              const isLead = i === 0;

              return (
                <Reveal
                  key={category._id}
                  delay={i * 0.04}
                  className={isLead ? "lg:col-span-2" : ""}
                >
                  <article
                    className={`group flex h-full overflow-hidden rounded-3xl border border-base-300 transition hover:border-[#0F766E]/60 ${
                      isLead
                        ? "flex-col bg-[#0F241D] text-white sm:flex-row"
                        : "flex-col bg-[#F4F7F5]/65 text-[#0F241D] hover:bg-base-100"
                    }`}
                  >
                    <div
                      className={`relative overflow-hidden ${
                        isLead
                          ? "h-48 sm:h-auto sm:w-2/5"
                          : "h-40 w-full border-b border-base-300/70"
                      }`}
                    >
                      <CategoryThumb src={category.image} alt={category.name} />
                      {rateLabel && (
                        <span className="absolute left-3 top-3 rounded-full bg-base-100/95 px-3 py-1 text-xs font-semibold tabular-nums text-[#0F241D]">
                          {rateLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="text-xl font-semibold tracking-tight">
                          {category.name}
                        </h3>
                        <p
                          className={`mt-2 line-clamp-3 text-sm leading-relaxed ${
                            isLead ? "text-white/75" : "text-[#0F241D]/70"
                          }`}
                        >
                          {category.description}
                        </p>
                      </div>
                      <Link
                        href={`/waste-categories?open=${category._id}`}
                        className={`mt-5 inline-flex items-center gap-1 text-sm font-semibold hover:underline ${
                          isLead ? "text-[#5EEAD4]" : "text-[#0F766E]"
                        }`}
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
