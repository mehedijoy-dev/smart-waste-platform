import type { Metadata } from "next";
import CategoryExplorer from "@/components/public/CategoryExplorer";

export const metadata: Metadata = { title: "Waste categories | EcoCollect" };

export default function WasteCategoriesPage() {
  return (
    <>
      <section className="bg-gradient-to-br from-base-200 to-base-100 py-14 text-center sm:py-20">
        <div className="mx-auto max-w-3xl px-4">
          <h1 className="text-4xl font-bold sm:text-5xl">Waste categories</h1>
          <p className="mt-4 text-lg opacity-75">
            See what we collect, what each category accepts and the price per
            kilogram.
          </p>
        </div>
      </section>
      <CategoryExplorer />
    </>
  );
}
