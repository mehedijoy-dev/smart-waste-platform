"use client";

import {
  ArrowUpRight,
  Building2,
  CalendarCheck,
  Cpu,
  Home,
  Leaf,
  Recycle,
} from "lucide-react";
import Link from "next/link";
import RequestPickupButton from "@/components/public/RequestPickupButton";
import Reveal from "@/components/public/Reveal";
import SectionHeading from "@/components/public/SectionHeading";
import { useCategories } from "@/lib/use-categories";

const SERVICES = [
  {
    icon: Home,
    title: "Household waste pickup",
    text: "Regular or one-time pickup of sorted household waste from your doorstep.",
  },
  {
    icon: Building2,
    title: "Business collection",
    text: "Offices, shops and restaurants can request collection for larger quantities.",
  },
  {
    icon: CalendarCheck,
    title: "Scheduled pickups",
    text: "Choose your preferred date and time slot and get a confirmed schedule.",
  },
  {
    icon: Recycle,
    title: "Sorting and recycling",
    text: "Collected waste is sorted and the recyclable share is recorded for you.",
  },
  {
    icon: Cpu,
    title: "E-waste handling",
    text: "Old electronics and batteries are collected and handled separately and safely.",
  },
  {
    icon: Leaf,
    title: "Organic waste",
    text: "Kitchen and garden waste is collected for composting instead of landfill.",
  },
];

export default function ServicesPage() {
  const { categories, loading } = useCategories();

  return (
    <>
      {/* Editorial Dark Hero */}
      <section className="relative overflow-hidden border-b border-[#1F3124] bg-[#111C14] py-16 text-center text-white sm:py-22">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[38rem] -translate-x-1/2 rounded-full bg-[#A3E635]/15 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
            Pickup &amp; Recycling
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Our services
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
            From doorstep pickup to recycling records, everything you need to
            manage waste responsibly.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <RequestPickupButton className="btn btn-lg rounded-full border-0 bg-[#A3E635] px-7 font-bold text-[#111C14] hover:bg-[#BEF264] active:bg-[#BEF264]">
              Request Pickup
            </RequestPickupButton>
            <Link
              href="/waste-categories"
              className="group btn btn-lg btn-outline rounded-full border-white/25 text-white hover:border-[#A3E635] hover:bg-white/10 active:border-[#A3E635] active:bg-white/10"
            >
              Browse categories
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-[#F7F9F5] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, i) => {
              const Icon = service.icon;
              return (
                <Reveal key={service.title} delay={i * 0.05}>
                  <div className="group flex h-full flex-col rounded-3xl border border-[#DCE4D7] bg-white p-6 transition duration-300 hover:-translate-y-0.5 hover:border-[#111C14]/30 active:-translate-y-0.5 active:border-[#111C14]/30 sm:p-7">
                    <div className="flex items-center justify-between">
                      <div className="inline-flex rounded-2xl bg-[#111C14] p-3 text-[#A3E635] transition duration-300 group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:bg-[#A3E635] group-active:text-[#111C14]">
                        <Icon size={24} />
                      </div>
                      <span className="font-mono text-xs font-bold text-[#111C14]/35">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h2 className="mt-5 text-lg font-bold tracking-tight text-[#111C14]">
                      {service.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#111C14]/70">
                      {service.text}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="border-t border-[#DCE4D7] bg-[#EEF3EA] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Collection"
            title="Waste categories available for pickup"
            subtitle="These categories are managed by our team and always up to date."
          />

          {loading ? (
            <div className="mt-8 h-24 w-full animate-pulse rounded-3xl border border-[#DCE4D7] bg-white" />
          ) : (
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  href={`/waste-categories?open=${category._id}`}
                  className="group inline-flex items-center gap-2.5 rounded-full border border-[#DCE4D7] bg-white px-5 py-3 text-sm font-semibold text-[#111C14] transition hover:border-[#111C14] hover:bg-[#111C14] hover:text-white active:border-[#111C14] active:bg-[#111C14] active:text-white"
                >
                  <span>{category.name}</span>
                  <span className="rounded-full bg-[#A3E635]/20 px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#3F6212] group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:bg-[#A3E635] group-active:text-[#111C14]">
                    ৳{category.pricePerKg}/kg
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <RequestPickupButton className="btn rounded-full border-0 bg-[#111C14] px-7 font-semibold text-white hover:bg-[#1F3124] active:bg-[#1F3124]">
              Request Pickup
            </RequestPickupButton>
          </div>
        </div>
      </section>
    </>
  );
}
