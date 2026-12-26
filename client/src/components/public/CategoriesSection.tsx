"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, ShieldAlert } from "lucide-react";
import { useCategories } from "@/lib/use-categories";
import Reveal from "./Reveal";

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

function getCategoryPhoto(name: string, index: number) {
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

  return pool[index % pool.length] || CATEGORY_IMAGE_URLS.fallback;
}

function formatRate(category: {
  pricePerKg?: number;
  ratePerKg?: number;
  unitPrice?: number;
}) {
  const rate = category.pricePerKg ?? category.ratePerKg ?? category.unitPrice;
  if (typeof rate !== "number" || Number.isNaN(rate)) return null;
  return `৳${rate}/kg`;
}

function CategoryMedia({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#18261C] text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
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
      className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.05] group-active:scale-[1.05] group-[.is-focused]:scale-[1.05]"
    />
  );
}

function CategoryCard({
  category,
  index,
  rateLabel,
  photoUrl,
}: {
  category: {
    _id: string;
    name: string;
    description: string;
  };
  index: number;
  rateLabel: string | null;
  photoUrl: string;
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
    <Reveal key={category._id} delay={index * 0.04} className="h-full">
      <article
        ref={cardRef}
        onTouchStart={() => setFocused(true)}
        onTouchEnd={() => {
          window.setTimeout(() => setFocused(false), 600);
        }}
        className={`group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] text-white transition duration-300 hover:-translate-y-1 hover:border-[#A3E635]/70 hover:shadow-[0_22px_48px_-22px_rgba(17,28,20,0.55)] active:-translate-y-1 active:border-[#A3E635]/70 active:shadow-[0_22px_48px_-22px_rgba(17,28,20,0.55)] ${
          focused
            ? "is-focused -translate-y-1 border-[#A3E635]/70 shadow-[0_22px_48px_-22px_rgba(17,28,20,0.55)]"
            : ""
        }`}
      >
        <div>
          <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#18261C]">
            <CategoryMedia src={photoUrl} alt={category.name} />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111C14]/55 via-transparent to-transparent" />
          </div>

          <div className="p-6 pb-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A3E635]">
                0{index + 1} · Stream
              </span>
              {rateLabel && (
                <span className="shrink-0 rounded-full bg-[#A3E635] px-3 py-0.5 text-xs font-bold tabular-nums text-[#111C14]">
                  {rateLabel}
                </span>
              )}
            </div>

            <h3 className="mt-2.5 text-xl font-bold tracking-tight text-white">
              {category.name}
            </h3>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/75">
              {category.description}
            </p>
          </div>
        </div>

        <div className="px-6 pb-6 pt-4">
          <Link
            href={`/waste-categories?open=${category._id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A3E635] transition hover:text-white active:text-white group-[.is-focused]:text-white"
          >
            Learn more
            <ArrowUpRight className="h-4 w-4 arrow-tilt transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5 group-[.is-focused]:translate-x-0.5 group-[.is-focused]:translate-y-0.5" />
          </Link>
        </div>
      </article>
    </Reveal>
  );
}

export default function CategoriesSection() {
  const { categories, loading, error } = useCategories();
  const visible = categories.slice(0, 6);

  return (
    <section className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white sm:p-7 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
              What we collect
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Waste categories we accept
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/75">
              Verified streams with per-kilogram rates visible before booking.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-end">
            {!loading && categories.length > 0 && (
              <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold tabular-nums text-[#A3E635]">
                {visible.length} active streams
              </span>
            )}
            <Link
              href="/waste-categories"
              className="group inline-flex w-fit items-center gap-2 rounded-full bg-[#A3E635] px-4 py-2 text-sm font-semibold text-[#111C14] transition hover:bg-[#BEF264] active:bg-[#BEF264]"
            >
              View all categories
              <ArrowUpRight className="h-4 w-4 arrow-tilt transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="skeleton h-80 rounded-3xl border border-[#1F3124] bg-[#111C14]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 flex flex-col items-center rounded-3xl border border-[#1F3124] bg-[#111C14] px-6 py-12 text-center text-white">
            <ShieldAlert className="h-7 w-7 text-[#A3E635]" />
            <p className="mt-3 text-sm font-semibold">
              Could not load waste categories
            </p>
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-3xl border border-[#1F3124] bg-[#111C14] px-6 py-12 text-center text-white">
            <Layers className="h-7 w-7 text-[#A3E635]" />
            <p className="mt-3 text-sm font-semibold">
              No active waste categories yet
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((category, i) => {
              const rateLabel = formatRate(category);
              const photoUrl = getCategoryPhoto(category.name, i);

              return (
                <CategoryCard
                  key={category._id}
                  category={category}
                  index={i}
                  rateLabel={rateLabel}
                  photoUrl={photoUrl}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
