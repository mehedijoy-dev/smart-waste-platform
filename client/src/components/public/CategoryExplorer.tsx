"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import type { Category } from "@/lib/types";
import { useCategories } from "@/lib/use-categories";
import RequestPickupButton from "./RequestPickupButton";

const CATEGORY_IMAGE_URLS = {
  ewaste: "https://earth.org/wp-content/uploads/2022/05/Untitled-design-30.jpg",
  glass:
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCKKsuoHbGvfMPJOhU43SGHpha6OCBG4PfIpDwYw7SezzwN5jwCKCwyZU&s=10",
  metal:
    "https://img.magnific.com/premium-photo/pile-rusty-metal-scrap-waste-recycling-facility-salvage_908344-250716.jpg?semt=ais_hybrid&w=740&q=80",
  organic:
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-pnqUAnCLLFTbtnEqQkpceyTc5EQ0VGVlypOWdJcWU5uOEBuHRx0jCmTm&s=10",
  paper:
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSchS_Tdodf8j8iSP9_CRuRkGGWxhIUbO9K-qqTBmFcGHp5zkqEayZJj_c&s=10",
  plastic:
    "https://www.azocleantech.com/images/Article_Images/ImageForArticle_913(1).jpg",
  fallback:
    "https://earth.org/wp-content/uploads/2022/05/Untitled-design-30.jpg",
};

function getCategoryPhoto(name: string, fallbackIndex = 0) {
  const key = name.toLowerCase().replace(/[^a-z]/g, "");
  if (key.includes("ewaste") || key.includes("electro")) {
    return CATEGORY_IMAGE_URLS.ewaste || CATEGORY_IMAGE_URLS.fallback;
  }
  if (key.includes("glass")) {
    return CATEGORY_IMAGE_URLS.glass || CATEGORY_IMAGE_URLS.fallback;
  }
  if (key.includes("metal") || key.includes("scrap")) {
    return CATEGORY_IMAGE_URLS.metal || CATEGORY_IMAGE_URLS.fallback;
  }
  if (key.includes("organic") || key.includes("compost")) {
    return CATEGORY_IMAGE_URLS.organic || CATEGORY_IMAGE_URLS.fallback;
  }
  if (key.includes("paper") || key.includes("cardboard")) {
    return CATEGORY_IMAGE_URLS.paper || CATEGORY_IMAGE_URLS.fallback;
  }
  if (key.includes("plastic") || key.includes("pet")) {
    return CATEGORY_IMAGE_URLS.plastic || CATEGORY_IMAGE_URLS.fallback;
  }

  const pool = [
    CATEGORY_IMAGE_URLS.ewaste,
    CATEGORY_IMAGE_URLS.glass,
    CATEGORY_IMAGE_URLS.metal,
    CATEGORY_IMAGE_URLS.organic,
    CATEGORY_IMAGE_URLS.paper,
    CATEGORY_IMAGE_URLS.plastic,
  ].filter(Boolean);

  return pool[fallbackIndex % pool.length] || CATEGORY_IMAGE_URLS.fallback;
}

function CategoryImage({
  src,
  alt,
  tall = false,
}: {
  src: string;
  alt: string;
  tall?: boolean;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [exhausted, setExhausted] = useState(false);
  const heightClass = tall ? "h-64" : "h-52";

  function handleError() {
    if (currentSrc !== CATEGORY_IMAGE_URLS.fallback) {
      setCurrentSrc(CATEGORY_IMAGE_URLS.fallback);
    } else {
      setExhausted(true);
    }
  }

  if (exhausted) {
    return (
      <div
        className={`flex ${heightClass} w-full items-center justify-center border-b border-white/10 bg-[#18261C] text-sm font-semibold text-white/65`}
      >
        {alt}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      onError={handleError}
      className={`${heightClass} w-full border-b border-white/10 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] group-active:scale-[1.04] group-[.is-focused]:scale-[1.04]`}
    />
  );
}

function CategoryCard({
  category,
  idx,
  onSelect,
}: {
  category: Category;
  idx: number;
  onSelect: (category: Category) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const isTouchDevice =
      window.matchMedia?.("(hover: none), (pointer: coarse)").matches ?? false;
    if (!isTouchDevice) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setFocused(entry.isIntersecting && entry.intersectionRatio >= 0.65);
        }
      },
      { threshold: [0, 0.65, 1] },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={cardRef}
      onTouchStart={() => setFocused(true)}
      onTouchEnd={() => {
        window.setTimeout(() => setFocused(false), 600);
      }}
      className={`group flex flex-col overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#A3E635]/70 hover:shadow-[0_22px_48px_-22px_rgba(17,28,20,0.55)] active:-translate-y-1 active:border-[#A3E635]/70 active:shadow-[0_22px_48px_-22px_rgba(17,28,20,0.55)] ${
        focused
          ? "is-focused -translate-y-1 border-[#A3E635]/70 shadow-[0_22px_48px_-22px_rgba(17,28,20,0.55)]"
          : ""
      }`}
    >
      <div className="relative overflow-hidden bg-[#18261C]">
        <CategoryImage
          src={getCategoryPhoto(category.name, idx)}
          alt={category.name}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111C14]/55 via-transparent to-transparent" />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight text-white">
            {category.name}
          </h2>
          <span className="whitespace-nowrap rounded-full bg-[#A3E635] px-3 py-1 text-xs font-bold tabular-nums text-[#111C14]">
            ৳{category.pricePerKg}/kg
          </span>
        </div>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-white/75">
          {category.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {category.acceptedExamples.slice(0, 4).map((example) => (
            <span
              key={example}
              className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-white/85"
            >
              {example}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center gap-2.5 pt-6">
          <button
            type="button"
            className="group btn btn-sm flex-1 rounded-full border border-white/20 bg-transparent font-semibold text-white hover:border-[#A3E635] hover:bg-white/10 active:border-[#A3E635] active:bg-white/10"
            onClick={() => onSelect(category)}
          >
            View details
          </button>
          <RequestPickupButton className="group btn btn-sm flex-1 rounded-full border-0 bg-[#A3E635] font-semibold text-[#111C14] hover:bg-[#BEF264] active:bg-[#BEF264]">
            Request Pickup
            <ArrowRight className="h-3.5 w-3.5 arrow-tilt transition-transform duration-300 group-hover:translate-x-0.5 group-active:translate-x-0.5 group-[.is-focused]:translate-x-0.5" />
          </RequestPickupButton>
        </div>
      </div>
    </article>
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
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto mb-6 flex w-full max-w-md items-center gap-2.5 rounded-full border border-[#E3E8DF] bg-[#F7F9F5] px-4 py-2 transition focus-within:border-[#111C14] focus-within:bg-white">
        <Search size={16} className="shrink-0 text-[#111C14]/65" />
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
            className="rounded-full p-0.5 text-[#111C14]/55 hover:bg-[#E3E8DF]/70 hover:text-[#111C14]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="skeleton h-96 rounded-3xl border border-[#1F3124] bg-[#111C14]"
            />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-3xl border border-[#1F3124] bg-[#111C14] py-10 text-center text-sm text-white/75">
          Could not load categories. Please try again later.
        </p>
      ) : filtered.length === 0 ? (
        <p className="rounded-3xl border border-[#1F3124] bg-[#111C14] py-10 text-center text-sm text-white/75">
          No categories found.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((category, idx) => (
            <CategoryCard
              key={category._id}
              category={category}
              idx={idx}
              onSelect={(cat) => setManualSelected(cat)}
            />
          ))}
        </div>
      )}

      {selected && (
        <div className="modal modal-open">
          <div className="modal-box max-w-xl overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] p-0 text-white shadow-2xl">
            <div className="relative overflow-hidden bg-[#18261C]">
              <CategoryImage
                src={getCategoryPhoto(selected.name)}
                alt={selected.name}
                tall
              />
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {
                  setManualSelected(null);
                  setDismissedQueryOpen(true);
                }}
                className="btn btn-circle btn-sm absolute right-3 top-3 border border-white/15 bg-[#111C14]/90 text-white hover:border-[#A3E635] hover:bg-[#A3E635] hover:text-[#111C14]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-2xl font-bold tracking-tight text-white">
                  {selected.name}
                </h3>
                <span className="whitespace-nowrap rounded-full bg-[#A3E635] px-3.5 py-1 text-sm font-bold tabular-nums text-[#111C14]">
                  ৳{selected.pricePerKg} / kg
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-white/75">
                {selected.description}
              </p>

              <h4 className="mt-5 text-sm font-bold text-[#A3E635]">
                Accepted waste
              </h4>
              <ul className="mt-2.5 grid list-disc gap-1.5 pl-5 text-sm text-white/80 sm:grid-cols-2">
                {selected.acceptedExamples.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>

              <div className="modal-action mt-6 flex items-center gap-2.5">
                <button
                  type="button"
                  className="btn rounded-full border border-white/20 bg-transparent font-semibold text-white hover:border-white/40 hover:bg-white/10"
                  onClick={() => {
                    setManualSelected(null);
                    setDismissedQueryOpen(true);
                  }}
                >
                  Close
                </button>
                <RequestPickupButton className="group btn rounded-full border-0 bg-[#A3E635] font-semibold text-[#111C14] hover:bg-[#BEF264]">
                  Request Pickup
                  <ArrowRight className="h-4 w-4 arrow-tilt" />
                </RequestPickupButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
