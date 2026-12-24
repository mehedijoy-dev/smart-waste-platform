"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";
import RequestPickupButton from "./RequestPickupButton";

export default function HeroSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="bg-base-100">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        {/* Left column: Value proposition & CTAs */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified doorstep pickup & recycling
          </div>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-base-content sm:text-5xl lg:leading-[1.12]">
            Waste pickup made simple. A cleaner city for everyone.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-base-content/75 sm:text-lg">
            Request a pickup from home, track every operator milestone, settle
            payments online, and view verified recycling impact.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <RequestPickupButton className="btn btn-primary btn-lg gap-2 px-6" />
            <Link
              href="/services"
              className="btn btn-outline btn-lg border-base-300 bg-base-100 hover:border-primary hover:bg-primary/5"
            >
              Explore Services
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-base-300/70 pt-6 text-xs font-medium text-base-content/70">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Transparent fee breakdown
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Live status timeline
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Stripe checkout verified
            </span>
          </div>
        </div>

        {/* Right column: Photography card + floating status summary */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-2xl border border-base-300 bg-base-200">
            <div className="relative aspect-[4/3] w-full">
              {!imgError ? (
                <Image
                  src="/images/hero-collection.jpg"
                  alt="Sorted recycling bins and doorstep waste collection"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/10 via-base-200 to-secondary/10 p-8 text-center">
                  <span className="rounded-full border border-primary/20 bg-base-100 px-3 py-1 text-xs font-semibold text-primary">
                    Add public/images/hero-collection.jpg
                  </span>
                  <p className="max-w-xs text-sm text-base-content/70">
                    Place your hero collection photograph at{" "}
                    <code className="font-mono text-xs">
                      public/images/hero-collection.jpg
                    </code>{" "}
                    to display it here.
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 divide-x divide-base-300 border-t border-base-300 bg-base-100">
              <div className="px-4 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-base-content/60">
                  Pickup SLA
                </p>
                <p className="mt-0.5 text-sm font-bold tabular-nums text-base-content">
                  Under 24h
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-base-content/60">
                  Recovery Rate
                </p>
                <p className="mt-0.5 text-sm font-bold tabular-nums text-primary">
                  84% Recycled
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-base-content/60">
                  Settlement
                </p>
                <p className="mt-0.5 text-sm font-bold text-base-content">
                  Instant Receipt
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
