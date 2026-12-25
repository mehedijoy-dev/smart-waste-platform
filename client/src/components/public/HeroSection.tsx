"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Recycle, ShieldCheck, Star } from "lucide-react";
import RequestPickupButton from "./RequestPickupButton";

const PRIMARY_HERO_IMAGE =
  "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1920&q=80";
const FALLBACK_HERO_IMAGE =
  "https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=1920&q=80";

export default function HeroSection() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const [imgSrc, setImgSrc] = useState(PRIMARY_HERO_IMAGE);
  const [imgFailed, setImgFailed] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [wasteType, setWasteType] = useState("plastic");

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const scrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  function handleImageError() {
    if (imgSrc === PRIMARY_HERO_IMAGE) {
      setImgSrc(FALLBACK_HERO_IMAGE);
    } else {
      setImgFailed(true);
    }
  }

  function handleEstimateSubmit(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({
      category: wasteType,
      ...(name.trim() ? { name: name.trim() } : {}),
      ...(phone.trim() ? { phone: phone.trim() } : {}),
    });
    router.push(`/waste-categories?${params.toString()}`);
  }

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[640px] w-full items-center overflow-hidden bg-[#091310] py-12 text-white sm:py-16"
    >
      {/* Full-bleed waste collection team background with zoom + scroll scale */}
      <motion.div
        style={{ scale: scrollScale }}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      >
        {!imgFailed ? (
          <motion.img
            src={imgSrc}
            alt="EcoCollect operators collecting and sorting recyclable waste"
            onError={handleImageError}
            initial={{ scale: 1.02 }}
            animate={{ scale: [1.02, 1.09, 1.02] }}
            transition={{
              duration: 20,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_35%_35%,#0f766e_0%,#091310_72%)]" />
        )}
      </motion.div>

      {/* Balanced dark scrim so people & action stay visible */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#091310]/88 via-[#091310]/55 to-[#091310]/45" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        {/* Left column */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            Verified doorstep pickup & recycling
          </div>

          <h1 className="mt-5 text-4xl font-bold leading-[1.04] tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-[4.15rem]">
            Make your{" "}
            <span className="italic font-bold text-primary">waste pay</span> for
            itself
          </h1>

          <p className="mt-5 max-w-xl font-sans text-sm leading-relaxed text-white/90 sm:text-base">
            EcoCollect schedules doorstep pickups, applies transparent per-kg
            rates, and tracks every kilogram from verified operator weigh-in to
            recycling.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <RequestPickupButton className="btn rounded-full border-0 bg-primary px-6 font-sans font-semibold text-primary-content hover:bg-accent hover:text-accent-content">
              Request Waste Pickup
              <ArrowRight className="h-4 w-4" />
            </RequestPickupButton>
            <Link
              href="/services"
              className="btn rounded-full border-0 bg-white px-6 font-sans font-semibold text-[#111c14] hover:bg-white/90"
            >
              Explore Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Bottom trust & settlement strip */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <div className="rounded-2xl border border-white/20 bg-black/45 px-4 py-3 backdrop-blur-xs">
              <p className="text-[11px] font-medium text-white/80">
                Trusted By Households & Offices
              </p>
              <div className="mt-1 flex items-center gap-2 text-xs font-semibold">
                <Star className="h-4 w-4 fill-primary text-primary" />
                <span>4.9 Verified Rating</span>
                <span className="text-white/40">•</span>
                <span className="text-white/85">Actual-kg billing</span>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-black/45 px-4 py-3 backdrop-blur-xs">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/20 text-primary">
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

        {/* Right column: Floating quick-estimate card */}
        <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:justify-self-end">
          <div className="absolute -right-4 -top-5 z-20 flex h-20 w-20 rotate-12 flex-col items-center justify-center rounded-full bg-primary text-center text-[11px] font-extrabold leading-tight text-primary-content shadow-lg">
            <span>24/7</span>
            <span>Pickup</span>
            <span>Support</span>
          </div>

          <form
            onSubmit={handleEstimateSubmit}
            className="rounded-[26px] bg-white p-6 text-[#111c14] shadow-2xl sm:p-7"
          >
            <h2 className="text-2xl font-bold leading-snug text-[#111c14]">
              Check per-kg pickup rates
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#111c14]/65">
              Enter your details to jump straight into category rates or book a
              verified operator slot.
            </p>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111c14]">
                  Name <span className="text-accent">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="input w-full rounded-xl border-0 bg-[#f3f5f2] text-sm text-[#111c14] placeholder:text-[#111c14]/45 focus:outline-2 focus:outline-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111c14]">
                  Phone <span className="text-accent">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                  className="input w-full rounded-xl border-0 bg-[#f3f5f2] text-sm text-[#111c14] placeholder:text-[#111c14]/45 focus:outline-2 focus:outline-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111c14]">
                  Waste category <span className="text-accent">*</span>
                </label>
                <select
                  value={wasteType}
                  onChange={(e) => setWasteType(e.target.value)}
                  className="select w-full rounded-xl border-0 bg-[#f3f5f2] text-sm text-[#111c14] focus:outline-2 focus:outline-primary"
                >
                  <option value="plastic">Plastic & PET Bottles</option>
                  <option value="paper">Paper & Cardboard</option>
                  <option value="metal">Scrap Metal & Cans</option>
                  <option value="ewaste">E-Waste & Electronics</option>
                  <option value="organic">Organic & Compostable</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#13382b] py-3.5 text-sm font-semibold text-white transition hover:bg-primary hover:text-primary-content"
            >
              View rates & estimate
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
