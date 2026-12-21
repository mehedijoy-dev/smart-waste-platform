"use client";

import Link from "next/link";
import { useCategories } from "@/lib/use-categories";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function CategoriesSection() {
  const { categories, loading, error } = useCategories();

  return (
    <section className="bg-base-200 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading
          eyebrow="What we collect"
          title="Waste categories we accept"
          subtitle="Choose from the categories below. Each one shows its price per kilogram before you book."
        />

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-72" />
            ))}
          </div>
        ) : error || categories.length === 0 ? (
          <p className="text-center opacity-70">
            Categories are not available right now.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category, i) => (
              <Reveal key={category._id} delay={i * 0.05}>
                <div className="flex h-full flex-col overflow-hidden rounded-box bg-base-100 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-48 w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-semibold">{category.name}</h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm opacity-70">
                      {category.description}
                    </p>
                    <Link
                      href={`/waste-categories?open=${category._id}`}
                      className="mt-4 text-sm font-semibold text-primary hover:underline"
                    >
                      Learn more →
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link href="/waste-categories" className="btn btn-outline">
            View all categories
          </Link>
        </div>
      </div>
    </section>
  );
}
