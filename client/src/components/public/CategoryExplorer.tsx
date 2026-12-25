"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import type { Category } from "@/lib/types";
import { useCategories } from "@/lib/use-categories";
import RequestPickupButton from "./RequestPickupButton";

function CategoryImage({
  src,
  alt,
  tall = false,
}: {
  src?: string;
  alt: string;
  tall?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const heightClass = tall ? "h-60" : "h-52";

  if (!src || failed) {
    return (
      <div
        className={`flex ${heightClass} w-full items-center justify-center border-b border-[#E3E8DF] bg-[#F7F9F5] text-sm font-semibold text-[#111C14]/70`}
      >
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
      className={`${heightClass} w-full border-b border-[#E3E8DF] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
    />
  );
}

export default function CategoryExplorer() {
  const { categories, loading, error } = useCategories();
  const [search, setSearch] = useState("");
  const [manualSelected, setManualSelected] = useState<Category | null>(null);
  const [dismissedQueryOpen, setDismissedQueryOpen] = useState(false);

  const queryOpenCategory = useMemo(() => {
    if (dismissedQueryOpen || typeof window === "undefined") return null;
    const id = new URLSearchParams(window.location.search).get("open");
    if (!id) return null;
    return categories.find((c) => c._id === id) ?? null;
  }, [categories, dismissedQueryOpen]);

  const selected = manualSelected ?? queryOpenCategory;

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      {/* Search bar */}
      <div className="mx-auto mb-10 flex w-full max-w-md items-center gap-2.5 rounded-full border border-[#E3E8DF] bg-[#F7F9F5] px-4 py-2.5 transition focus-within:border-[#111C14] focus-within:bg-white">
        <Search size={16} className="shrink-0 text-[#111C14]/60" />
        <input
          type="search"
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-sm text-[#111C14] placeholder:text-[#111C14]/45 focus:outline-none"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearch("")}
            className="rounded-full p-0.5 text-[#111C14]/50 hover:bg-[#E3E8DF]/60 hover:text-[#111C14]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="skeleton h-96 rounded-3xl border border-[#E3E8DF] bg-[#F7F9F5]"
            />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-3xl border border-[#E3E8DF] bg-[#F7F9F5] py-12 text-center text-sm text-[#111C14]/70">
          Could not load categories. Please try again later.
        </p>
      ) : filtered.length === 0 ? (
        <p className="rounded-3xl border border-[#E3E8DF] bg-[#F7F9F5] py-12 text-center text-sm text-[#111C14]/70">
          No categories found.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((category) => (
            <article
              key={category._id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#E3E8DF] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#111C14]/35 hover:shadow-lg"
            >
              <div className="overflow-hidden">
                <CategoryImage src={category.image} alt={category.name} />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold text-[#111C14]">
                    {category.name}
                  </h2>
                  <span className="whitespace-nowrap rounded-full bg-[#A3E635] px-3 py-1 text-xs font-bold tabular-nums text-[#111C14]">
                    ৳{category.pricePerKg}/kg
                  </span>
                </div>

                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#111C14]/70">
                  {category.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {category.acceptedExamples.slice(0, 4).map((example) => (
                    <span
                      key={example}
                      className="rounded-full border border-[#E3E8DF] bg-[#F7F9F5] px-2.5 py-0.5 text-xs font-medium text-[#111C14]/80"
                    >
                      {example}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-center gap-2.5 pt-6">
                  <button
                    type="button"
                    className="btn btn-sm flex-1 rounded-full border border-[#E3E8DF] bg-white font-semibold text-[#111C14] hover:border-[#111C14] hover:bg-[#F7F9F5]"
                    onClick={() => setManualSelected(category)}
                  >
                    View details
                  </button>
                  <RequestPickupButton className="btn btn-sm flex-1 rounded-full border-0 bg-[#111C14] font-semibold text-white hover:bg-[#A3E635] hover:text-[#111C14]">
                    Request Pickup
                    <ArrowRight className="h-3.5 w-3.5" />
                  </RequestPickupButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div className="modal modal-open">
          <div className="modal-box max-w-xl overflow-hidden rounded-3xl border border-[#E3E8DF] bg-white p-0 text-[#111C14] shadow-2xl">
            <div className="relative overflow-hidden">
              <CategoryImage src={selected.image} alt={selected.name} tall />
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {
                  setManualSelected(null);
                  setDismissedQueryOpen(true);
                }}
                className="btn btn-circle btn-sm absolute right-3 top-3 border border-[#E3E8DF] bg-white/95 text-[#111C14] hover:bg-[#111C14] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-2xl font-bold text-[#111C14]">
                  {selected.name}
                </h3>
                <span className="whitespace-nowrap rounded-full bg-[#A3E635] px-3.5 py-1 text-sm font-bold tabular-nums text-[#111C14]">
                  ৳{selected.pricePerKg} / kg
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#111C14]/75">
                {selected.description}
              </p>

              <h4 className="mt-5 text-sm font-bold text-[#111C14]">
                Accepted waste
              </h4>
              <ul className="mt-2.5 grid list-disc gap-1.5 pl-5 text-sm text-[#111C14]/75 sm:grid-cols-2">
                {selected.acceptedExamples.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>

              <div className="modal-action mt-6 flex items-center gap-2.5">
                <button
                  type="button"
                  className="btn rounded-full border border-[#E3E8DF] bg-white font-semibold text-[#111C14] hover:bg-[#F7F9F5]"
                  onClick={() => {
                    setManualSelected(null);
                    setDismissedQueryOpen(true);
                  }}
                >
                  Close
                </button>
                <RequestPickupButton className="btn rounded-full border-0 bg-[#A3E635] font-semibold text-[#111C14] hover:bg-[#65A30D] hover:text-white">
                  Request Pickup
                  <ArrowRight className="h-4 w-4" />
                </RequestPickupButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
