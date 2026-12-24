"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Category } from "@/lib/types";
import { useCategories } from "@/lib/use-categories";
import RequestPickupButton from "./RequestPickupButton";

function CategoryImage({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-48 w-full items-center justify-center border-b border-base-300/70 bg-[#EAF1EC] text-sm font-medium text-[#0F766E]">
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
      className="h-48 w-full border-b border-base-300/70 object-cover"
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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <label className="input mx-auto mb-8 flex w-full max-w-md items-center gap-2 rounded-xl border-base-300 bg-base-100 focus-within:border-[#0F766E]">
        <Search size={16} className="text-[#0F766E]" />
        <input
          type="search"
          placeholder="Search categories"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-sm text-[#0F241D]"
        />
      </label>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="skeleton h-96 rounded-2xl border border-base-300"
            />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-2xl border border-base-300 bg-base-100 py-10 text-center text-sm text-[#0F241D]/70">
          Could not load categories. Please try again later.
        </p>
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-base-300 bg-base-100 py-10 text-center text-sm text-[#0F241D]/70">
          No categories found.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((category) => (
            <article
              key={category._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 transition hover:border-[#0F766E]/60"
            >
              <CategoryImage src={category.image} alt={category.name} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-[#0F241D]">
                    {category.name}
                  </h2>
                  <span className="whitespace-nowrap rounded-full border border-[#0F766E]/20 bg-[#F4F7F5] px-3 py-1 text-xs font-semibold tabular-nums text-[#0F766E]">
                    ৳{category.pricePerKg}/kg
                  </span>
                </div>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#0F241D]/70">
                  {category.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {category.acceptedExamples.slice(0, 4).map((example) => (
                    <span
                      key={example}
                      className="rounded-full border border-base-300 bg-[#F4F7F5] px-2.5 py-0.5 text-xs text-[#0F241D]/80"
                    >
                      {example}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex gap-2 pt-5">
                  <button
                    className="btn btn-outline btn-sm flex-1 border-base-300 text-[#0F241D] hover:border-[#0F766E] hover:bg-[#F4F7F5]"
                    onClick={() => setManualSelected(category)}
                  >
                    View details
                  </button>
                  <RequestPickupButton className="btn btn-sm flex-1 border-0 bg-[#0F766E] text-white hover:bg-[#0B5D57]">
                    Request Pickup
                  </RequestPickupButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div className="modal modal-open">
          <div className="modal-box max-w-xl overflow-hidden rounded-2xl border border-base-300 p-0">
            <div className="relative">
              <CategoryImage src={selected.image} alt={selected.name} />
              <button
                aria-label="Close modal"
                onClick={() => {
                  setManualSelected(null);
                  setDismissedQueryOpen(true);
                }}
                className="btn btn-circle btn-sm absolute right-3 top-3 border-base-300 bg-base-100/95 text-[#0F241D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-2xl font-bold text-[#0F241D]">
                  {selected.name}
                </h3>
                <span className="whitespace-nowrap rounded-full border border-[#0F766E]/20 bg-[#F4F7F5] px-3.5 py-1 text-sm font-semibold tabular-nums text-[#0F766E]">
                  ৳{selected.pricePerKg} / kg
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#0F241D]/80">
                {selected.description}
              </p>
              <h4 className="mt-5 text-sm font-semibold text-[#0F241D]">
                Accepted waste
              </h4>
              <ul className="mt-2 grid list-disc gap-1 pl-5 text-sm text-[#0F241D]/75 sm:grid-cols-2">
                {selected.acceptedExamples.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>
              <div className="modal-action">
                <button
                  className="btn border-base-300 bg-base-100 text-[#0F241D]"
                  onClick={() => {
                    setManualSelected(null);
                    setDismissedQueryOpen(true);
                  }}
                >
                  Close
                </button>
                <RequestPickupButton className="btn border-0 bg-[#0F766E] text-white hover:bg-[#0B5D57]">
                  Request Pickup
                </RequestPickupButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
