"use client";

import {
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
      <section className="bg-gradient-to-br from-base-200 to-base-100 py-14 text-center sm:py-20">
        <div className="mx-auto max-w-3xl px-4">
          <h1 className="text-4xl font-bold sm:text-5xl">Our services</h1>
          <p className="mt-4 text-lg opacity-75">
            From doorstep pickup to recycling records, everything you need to
            manage waste responsibly.
          </p>
          <div className="mt-6">
            <RequestPickupButton className="btn btn-primary btn-lg">
              Request Pickup
            </RequestPickupButton>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, i) => (
            <Reveal key={service.title} delay={i * 0.05}>
              <div className="h-full rounded-box border border-base-300 p-6 transition hover:shadow-md">
                <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
                  <service.icon size={26} />
                </div>
                <h2 className="text-lg font-semibold">{service.title}</h2>
                <p className="mt-2 text-sm opacity-70">{service.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-base-200 py-16">
        <div className="mx-auto max-w-5xl px-4">
          <SectionHeading
            eyebrow="Collection"
            title="Waste categories available for pickup"
            subtitle="These categories are managed by our team and always up to date."
          />
          {loading ? (
            <div className="skeleton h-24 w-full" />
          ) : (
            <div className="flex flex-wrap justify-center gap-3">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  href={`/waste-categories?open=${category._id}`}
                  className="badge badge-lg badge-outline gap-2 bg-base-100 py-5"
                >
                  {category.name}
                  <span className="font-semibold text-primary">
                    ৳{category.pricePerKg}/kg
                  </span>
                </Link>
              ))}
            </div>
          )}
          <div className="mt-10 text-center">
            <RequestPickupButton className="btn btn-primary">
              Request Pickup
            </RequestPickupButton>
          </div>
        </div>
      </section>
    </>
  );
}
