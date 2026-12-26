"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Recycle, ShieldCheck, Star } from "lucide-react";
import RequestPickupButton from "./RequestPickupButton";

const PRIMARY_HERO_IMAGE =
  "https://i.pinimg.com/736x/9f/a4/b6/9fa4b6c4820601fdb9a18d9f15554180.jpg";
const FALLBACK_HERO_IMAGE =
  "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1920&q=80";

export default function HeroSection() {
  const [imgSrc, setImgSrc] = useState(PRIMARY_HERO_IMAGE);
  const [imgFailed, setImgFailed] = useState(false);

  function handleImageError() {
    if (imgSrc === PRIMARY_HERO_IMAGE) {
      setImgSrc(FALLBACK_HERO_IMAGE);
    } else {
      setImgFailed(true);
    }
  }

  return (
    <section className="relative flex min-h-[540px] w-full items-center overflow-hidden bg-[#091310] py-14 text-white sm:min-h-[620px] sm:py-24">
      <style>{`
        @keyframes heroZoomPulse {
          0%, 100% {
            transform: scale(1.02) translate3d(0, 0, 0);
          }
          50% {
            transform: scale(1.1) translate3d(0, 0, 0);
          }
        }
        .hero-ken-burns {
          animation: heroZoomPulse 20s ease-in-out infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-ken-burns {
            animation: none;
            transform: none;
          }
        }
      `}</style>

      {/* Full-bleed recycling background with slow zoom in/out */}
      <div className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden">
        {!imgFailed ? (
          <img
            src={imgSrc}
            alt="Waste sorting and recycling facility"
            onError={handleImageError}
            className="hero-ken-burns h-full w-full object-cover object-center"
          />
        ) : (
          <div className="hero-ken-burns h-full w-full bg-[radial-gradient(circle_at_50%_40%,#0f766e_0%,#091310_72%)]" />
        )}
      </div>

      {/* Balanced dark scrim for readability on mobile & desktop */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#091310]/85 via-[#091310]/72 to-[#091310]/90" />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-xs sm:px-4 sm:text-xs">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span>Verified doorstep pickup &amp; recycling</span>
        </div>

        <h1 className="mt-5 max-w-4xl font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white drop-shadow-sm sm:mt-6 sm:text-6xl lg:text-[3.85rem] xl:text-[4.2rem]">
          Make your{" "}
          <span className="italic font-bold text-primary">waste pay</span> for
          itself
        </h1>

        <p className="mt-4 max-w-xl font-sans text-sm leading-relaxed text-white/90 sm:mt-5 sm:max-w-2xl sm:text-lg">
          EcoCollect schedules doorstep pickups, applies transparent per-kg
          rates, and tracks every kilogram from verified operator weigh-in to
          recycling.
        </p>

        <div className="mt-7 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:mt-8 sm:max-w-none sm:flex-row sm:items-center sm:gap-3.5">
          <RequestPickupButton className="btn w-full rounded-full border-0 bg-primary px-7 font-sans font-semibold text-primary-content hover:bg-accent hover:text-accent-content sm:w-auto">
            Request Waste Pickup
            <ArrowRight className="h-4 w-4" />
          </RequestPickupButton>
          <Link
            href="/services"
            className="btn w-full rounded-full border-0 bg-white px-7 font-sans font-semibold text-[#111c14] hover:bg-white/90 sm:w-auto"
          >
            Explore Services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Centered trust & settlement strip */}
        <div className="mt-8 grid w-full max-w-xl grid-cols-1 gap-3 sm:mt-10 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-4">
          <div className="rounded-2xl border border-white/20 bg-black/50 px-4 py-3 text-left backdrop-blur-xs">
            <p className="text-[11px] font-medium text-white/80">
              Trusted By Households &amp; Offices
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <Star className="h-4 w-4 shrink-0 fill-primary text-primary" />
              <span>4.9 Verified Rating</span>
              <span className="text-white/40">•</span>
              <span className="text-white/85">Actual-kg billing</span>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-black/50 px-4 py-3 text-left backdrop-blur-xs">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-primary">
              <Recycle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/70">
                Settlement Rule
              </p>
              <p className="text-sm font-bold tabular-nums text-white">
                Actual kg × rate
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
