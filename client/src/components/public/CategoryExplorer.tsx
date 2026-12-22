"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Category } from "@/lib/types";
import { useCategories } from "@/lib/use-categories";
import RequestPickupButton from "./RequestPickupButton";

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
    <div className="mx-auto max-w-7xl px-4 py-12">
      <label className="input mx-auto mb-8 flex w-full max-w-md">
        <Search size={16} className="opacity-60" />
        <input
          type="search"
          placeholder="Search categories"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton h-96" />
          ))}
        </div>
      ) : error ? (
        <p className="text-center opacity-70">
          Could not load categories. Please try again later.
        </p>
      ) : filtered.length === 0 ? (
        <p className="text-center opacity-70">No categories found.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((category) => (
            <div
              key={category._id}
              className="flex flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={category.image}
                alt={category.name}
                className="h-48 w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{category.name}</h2>
                  <span className="badge badge-primary whitespace-nowrap">
                    ৳{category.pricePerKg}/kg
                  </span>
                </div>
                <p className="mt-2 line-clamp-3 text-sm opacity-70">
                  {category.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {category.acceptedExamples.slice(0, 4).map((example) => (
                    <span
                      key={example}
                      className="badge badge-outline badge-sm"
                    >
                      {example}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex gap-2 pt-5">
                  <button
                    className="btn btn-outline btn-sm flex-1"
                    onClick={() => setManualSelected(category)}
                  >
                    View details
                  </button>
                  <RequestPickupButton className="btn btn-primary btn-sm flex-1">
                    Request Pickup
                  </RequestPickupButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="modal modal-open">
          <div className="modal-box max-w-xl p-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.image}
              alt={selected.name}
              className="h-52 w-full object-cover"
            />
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-2xl font-bold">{selected.name}</h3>
                <span className="badge badge-primary badge-lg whitespace-nowrap">
                  ৳{selected.pricePerKg} / kg
                </span>
              </div>
              <p className="mt-3 opacity-80">{selected.description}</p>
              <h4 className="mt-5 font-semibold">Accepted waste</h4>
              <ul className="mt-2 grid list-disc gap-1 pl-5 text-sm sm:grid-cols-2">
                {selected.acceptedExamples.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>
              <div className="modal-action">
                <button
                  className="btn"
                  onClick={() => {
                    setManualSelected(null);
                    setDismissedQueryOpen(true);
                  }}
                >
                  Close
                </button>
                <RequestPickupButton className="btn btn-primary">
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
