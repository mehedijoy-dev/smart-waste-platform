"use client";

import Link from "next/link";
import { ArrowUpRight, Layers, ShieldAlert } from "lucide-react";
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

export default function CategoriesSection() {
  const { categories, loading, error } = useCategories();

  return (
    <section className="bg-base-200 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="What we collect"
            title="Waste categories we accept"
            subtitle="Choose from verified streams below. Per-kilogram pricing stays visible before you confirm pickup."
          />
          <Link
            href="/waste-categories"
            className="btn btn-outline self-start border-base-300 bg-base-100 hover:border-primary hover:bg-primary/5 md:self-auto"
          >
            View all categories
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
              >
                <div className="skeleton h-48 w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-5 w-2/3" />
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-4 w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-base-300 bg-base-100 px-6 py-12 text-center">
            <ShieldAlert className="h-7 w-7 text-error" />
            <p className="mt-3 text-sm font-semibold text-base-content">
              Could not load waste categories
            </p>
            <p className="mt-1 text-xs text-base-content/65">
              Please refresh or try again in a moment.
            </p>
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-base-300 bg-base-100 px-6 py-12 text-center">
            <Layers className="h-7 w-7 text-primary" />
            <p className="mt-3 text-sm font-semibold text-base-content">
              No active waste categories yet
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category, i) => {
              const rateLabel = formatRate(category);

              return (
                <Reveal key={category._id} delay={i * 0.05}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 transition hover:border-primary/50">
                    <div className="relative h-48 w-full overflow-hidden bg-base-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={category.image}
                        alt={category.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                      {rateLabel && (
                        <span className="absolute right-3 top-3 rounded-full border border-base-300/80 bg-base-100/95 px-3 py-1 text-xs font-semibold tabular-nums text-primary">
                          {rateLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-semibold text-base-content">
                        {category.name}
                      </h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-base-content/70">
                        {category.description}
                      </p>
                      <Link
                        href={`/waste-categories?open=${category._id}`}
                        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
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
