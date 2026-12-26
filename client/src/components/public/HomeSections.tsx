"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  ClipboardList,
  CreditCard,
  Layers,
  Leaf,
  LineChart,
  Recycle,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from "lucide-react";
import Link from "next/link";
import RequestPickupButton from "./RequestPickupButton";
import Reveal from "./Reveal";

const WHY = [
  {
    icon: ClipboardList,
    title: "Easy online requests",
    text: "Pick your waste types, enter an estimated weight and choose a time in minutes.",
    caption: "Slot booking & weight preview",
  },
  {
    icon: Tag,
    title: "Clear pricing",
    text: "Per-kilogram rates stay visible before booking; final billing follows real collected weight.",
    caption: "Rate locked before pickup",
  },
  {
    icon: BadgeCheck,
    title: "Verified operators",
    text: "Every pickup is assigned and approved by our operations team.",
    caption: "RBAC-assigned collectors",
  },
  {
    icon: LineChart,
    title: "Track every step",
    text: "Follow approval, pickup, payment, and recycling logs in one place.",
    caption: "Live status timeline",
  },
  {
    icon: CreditCard,
    title: "Secure online payment",
    text: "Card settlement is verified before marking a request complete.",
    caption: "Verified checkout flow",
  },
  {
    icon: Recycle,
    title: "Real recycling records",
    text: "See recyclable vs. residual breakdown after collection.",
    caption: "Audit-ready recovery log",
  },
];

const STEPS = [
  {
    icon: ClipboardList,
    title: "Submit a request",
    text: "Choose categories, estimated weight and pickup time.",
  },
  {
    icon: ShieldCheck,
    title: "Admin approves",
    text: "Our team reviews your request and assigns an operator.",
  },
  {
    icon: Truck,
    title: "Operator collects",
    text: "The operator confirms the schedule and collects your waste.",
  },
  {
    icon: CreditCard,
    title: "You pay the fee",
    text: "Pay the final fee based on the actual collected weight.",
  },
  {
    icon: Recycle,
    title: "Sorted and recycled",
    text: "Your waste is sorted and sent for recycling.",
  },
];

const BINS = [
  {
    accent: "border-t-4 border-t-[#A3E635]",
    tag: "Dry stream",
    title: "Plastic and paper",
    text: "Clean and dry bottles, containers, newspapers and cardboard.",
  },
  {
    accent: "border-t-4 border-t-[#65A30D]",
    tag: "Recoverable",
    title: "Glass and metal",
    text: "Bottles, jars, cans and metal scrap. Rinse them first.",
  },
  {
    accent: "border-t-4 border-t-[#111C14]",
    tag: "Compost",
    title: "Organic waste",
    text: "Vegetable peels, fruit waste and garden trimmings for compost.",
  },
  {
    accent: "border-t-4 border-t-[#A3E635]",
    tag: "Safe handling",
    title: "E-waste",
    text: "Old phones, chargers, batteries and small electronics.",
  },
];

const FAQ = [
  {
    q: "How do I request a pickup?",
    a: "Create a free account, open Request Pickup, choose your waste categories, enter the estimated weight and pickup details, then submit.",
  },
  {
    q: "How is the final fee calculated?",
    a: "The operator records the actual weight of each category. The fee is the sum of actual weight multiplied by the price per kilogram that was shown when you booked.",
  },
  {
    q: "Can I cancel a request?",
    a: "Yes. You can cancel while the request is requested, approved or scheduled. After the collection starts it can no longer be cancelled.",
  },
  {
    q: "How do I pay?",
    a: "After collection you will see the final fee in your request. Press Pay now and complete the payment by card on our secure payment page.",
  },
  {
    q: "Will I know what happened to my waste?",
    a: "Yes. After payment the operator records the recyclable and non-recyclable weight, and you can see the recycling summary in your request.",
  },
];

function FeatureIllustration({
  index,
  active,
}: {
  index: number;
  active: boolean;
}) {
  return (
    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#1F3124] bg-[#111C14] p-4 sm:h-52">
      <div
        className={`pointer-events-none absolute h-36 w-36 rounded-full bg-[#A3E635]/20 blur-2xl transition-opacity duration-500 ${
          active ? "opacity-100" : "opacity-30"
        }`}
      />

      <svg
        viewBox="0 0 240 130"
        className="relative z-10 h-full w-full max-w-[240px]"
        fill="none"
      >
        {index === 0 && (
          <>
            <rect
              x="32"
              y="20"
              width="176"
              height="90"
              rx="14"
              stroke="#A3E635"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              fill="#16241A"
            />
            <rect
              x="48"
              y="36"
              width="92"
              height="10"
              rx="5"
              fill="#A3E635"
              className={active ? "animate-pulse" : ""}
            />
            <rect
              x="48"
              y="56"
              width="136"
              height="8"
              rx="4"
              fill="#FFFFFF"
              fillOpacity="0.25"
            />
            <rect
              x="48"
              y="72"
              width="104"
              height="8"
              rx="4"
              fill="#FFFFFF"
              fillOpacity="0.18"
            />
            <circle
              cx="176"
              cy="41"
              r="10"
              fill="#A3E635"
              className={`origin-[176px_41px] transition-transform duration-500 ${
                active ? "scale-110" : "scale-90"
              }`}
            />
          </>
        )}

        {index === 1 && (
          <>
            <line
              x1="120"
              y1="22"
              x2="120"
              y2="104"
              stroke="#A3E635"
              strokeWidth="2.5"
            />
            <line
              x1="60"
              y1="54"
              x2="180"
              y2="54"
              stroke="#A3E635"
              strokeWidth="2.5"
            />
            <path
              d="M60 54L44 84H76L60 54Z"
              fill="#A3E635"
              fillOpacity="0.22"
              stroke="#A3E635"
              strokeWidth="1.5"
            />
            <path
              d="M180 54L164 84H196L180 54Z"
              fill="#A3E635"
              fillOpacity="0.22"
              stroke="#A3E635"
              strokeWidth="1.5"
            />
            <rect
              x="84"
              y="98"
              width="72"
              height="16"
              rx="8"
              fill="#A3E635"
              className={active ? "animate-pulse" : ""}
            />
          </>
        )}

        {index === 2 && (
          <>
            <circle
              cx="120"
              cy="65"
              r="38"
              stroke="#A3E635"
              strokeOpacity="0.35"
              strokeDasharray="6 6"
              strokeWidth="2"
              className={active ? "origin-center animate-spin" : ""}
              style={{ animationDuration: "14s" }}
            />
            <path
              d="M120 34L144 45V67C144 83 134 94 120 100C106 94 96 83 96 67V45L120 34Z"
              fill="#A3E635"
              fillOpacity="0.18"
              stroke="#A3E635"
              strokeWidth="2"
            />
            <path
              d="M108 66L116 74L133 57"
              stroke="#A3E635"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {index === 3 && (
          <>
            <line
              x1="44"
              y1="65"
              x2="196"
              y2="65"
              stroke="#FFFFFF"
              strokeOpacity="0.2"
              strokeWidth="3"
            />
            <line
              x1="44"
              y1="65"
              x2={active ? "196" : "80"}
              y2="65"
              stroke="#A3E635"
              strokeWidth="3"
              className="transition-all duration-700 ease-out"
            />
            {[44, 94, 144, 196].map((cx, idx) => (
              <circle
                key={cx}
                cx={cx}
                cy="65"
                r={idx === 3 && active ? "10" : "8"}
                fill={active || idx < 1 ? "#A3E635" : "#16241A"}
                stroke="#A3E635"
                strokeWidth="2"
                className="transition-all duration-500"
              />
            ))}
          </>
        )}

        {index === 4 && (
          <>
            <rect
              x="44"
              y="32"
              width="152"
              height="66"
              rx="12"
              fill="#16241A"
              stroke="#A3E635"
              strokeWidth="2"
            />
            <rect
              x="44"
              y="48"
              width="152"
              height="12"
              fill="#A3E635"
              fillOpacity="0.3"
            />
            <rect x="60" y="72" width="56" height="8" rx="4" fill="#A3E635" />
            <circle
              cx="172"
              cy="76"
              r="9"
              fill="#A3E635"
              className={active ? "animate-ping" : ""}
              style={{ animationDuration: "2.4s" }}
            />
            <circle cx="172" cy="76" r="7" fill="#A3E635" />
          </>
        )}

        {index === 5 && (
          <>
            <circle
              cx="120"
              cy="65"
              r="34"
              stroke="#FFFFFF"
              strokeOpacity="0.16"
              strokeWidth="10"
            />
            <circle
              cx="120"
              cy="65"
              r="34"
              stroke="#A3E635"
              strokeWidth="10"
              strokeDasharray="214"
              strokeDashoffset={active ? "44" : "180"}
              strokeLinecap="round"
              transform="rotate(-90 120 65)"
              className="transition-all duration-700 ease-out"
            />
            <text
              x="120"
              y="70"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="15"
              fontWeight="700"
            >
              {active ? "82%" : "0%"}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

export function WhyChooseUs() {
  const trackRef = useRef<HTMLElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    let rafId = 0;

    function updateStep() {
      const el = trackRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const scrolled = Math.min(Math.max(-rect.top, 0), scrollable);
      const progress = scrolled / scrollable;
      const totalSlots = WHY.length + 1;
      const nextStep = Math.min(WHY.length, Math.floor(progress * totalSlots));
      setActiveStep((prev) => (prev === nextStep ? prev : nextStep));
    }

    function onScroll() {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateStep();
      });
    }

    updateStep();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  function jumpToStep(step: number) {
    setActiveStep(step);
    const el = trackRef.current;
    if (!el) return;

    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;

    const totalSlots = WHY.length + 1;
    const targetProgress = (step + 0.45) / totalSlots;
    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({
      top: sectionTop + scrollable * Math.min(Math.max(targetProgress, 0), 1),
      behavior: "smooth",
    });
  }

  const isSplit = activeStep >= 1;

  return (
    <section
      ref={trackRef}
      className="relative border-y border-[#E3E8DF] bg-white"
      style={{ height: "440vh" }}
    >
      <div className="sticky top-16 flex min-h-[calc(100vh-4rem)] items-center py-3 sm:py-10 lg:overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-3.5 sm:gap-6 lg:flex-row lg:items-center">
            {/* Left: Smooth GPU dock (full -> 5/12 split) without layout thrashing */}
            <div
              className={`w-full shrink-0 transform-gpu transition-[flex-basis,max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[flex-basis] ${
                isSplit
                  ? "lg:max-w-[41.666667%] lg:basis-[41.666667%]"
                  : "lg:max-w-full lg:basis-full"
              }`}
            >
              <div
                className={`relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] text-white transition-padding duration-300 ease-out ${
                  isSplit
                    ? "p-4 sm:p-7"
                    : "min-h-[300px] p-6 sm:min-h-[380px] sm:p-10 lg:flex-row lg:items-end"
                }`}
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#A3E635]/15 blur-3xl" />

                <div className={`relative ${isSplit ? "w-full" : "max-w-2xl"}`}>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/30 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A3E635]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
                    Why choose us
                  </div>

                  <h2
                    className={`mt-3 font-bold leading-tight tracking-tight transition-colors duration-200 sm:mt-4 ${
                      isSplit
                        ? "text-xl sm:text-[32px]"
                        : "text-3xl sm:text-5xl"
                    }`}
                  >
                    Waste collection{" "}
                    <span className="text-[#A3E635]">without the hassle</span>
                  </h2>

                  <p
                    className={`mt-2 text-sm leading-relaxed text-white/75 sm:mt-3 ${
                      isSplit ? "hidden sm:block" : "block sm:text-base"
                    }`}
                  >
                    Built around verifiable weights, assigned operators, and
                    clear recycling records from pickup to settlement.
                  </p>

                  <div
                    className={`mt-4 flex-wrap gap-2 sm:mt-5 ${
                      isSplit ? "hidden sm:flex" : "flex"
                    }`}
                  >
                    {["Verified weights", "3-role RBAC", "Audit logs"].map(
                      (badge) => (
                        <span
                          key={badge}
                          className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/85"
                        >
                          {badge}
                        </span>
                      ),
                    )}
                  </div>

                  <div
                    className={`mt-4 grid grid-cols-6 gap-1.5 sm:mt-6 ${
                      isSplit ? "max-w-none" : "max-w-md"
                    }`}
                  >
                    {WHY.map((item, idx) => {
                      const stepNumber = idx + 1;
                      const isCurrent = activeStep === stepNumber;
                      const isPassed = activeStep > stepNumber;

                      return (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => jumpToStep(stepNumber)}
                          className={`h-8 rounded-xl text-xs font-bold tabular-nums transition-colors duration-150 ${
                            isCurrent
                              ? "bg-[#A3E635] text-[#111C14]"
                              : isPassed
                                ? "bg-[#A3E635]/25 text-[#A3E635]"
                                : "bg-white/10 text-white/60 hover:bg-white/20"
                          }`}
                        >
                          0{stepNumber}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`relative border-white/15 ${
                    isSplit
                      ? "mt-3.5 border-t pt-3 sm:mt-6 sm:pt-4"
                      : "mt-6 w-full border-t pt-4 lg:mt-0 lg:w-64 lg:border-t-0 lg:pt-0"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-white/70">
                    <span>
                      {activeStep === 0
                        ? "Scroll down to split & reveal"
                        : `Showing 0${activeStep} of 0${WHY.length}`}
                    </span>
                    <span className="font-semibold text-[#A3E635]">
                      {Math.round((activeStep / WHY.length) * 100)}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#A3E635] transition-[width] duration-200 ease-out"
                      style={{ width: `${(activeStep / WHY.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Reason Stage (slides in smoothly with transform + opacity) */}
            <div
              className={`relative min-w-0 flex-1 transform-gpu transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] ${
                isSplit
                  ? "min-h-[340px] translate-x-0 opacity-100 sm:min-h-[380px] lg:h-[380px] lg:min-h-0"
                  : "pointer-events-none hidden translate-x-6 opacity-0 lg:block lg:h-[380px]"
              }`}
            >
              {WHY.map((item, idx) => {
                const stepNumber = idx + 1;
                const isCurrent = activeStep === stepNumber;
                const isBefore = activeStep > stepNumber;
                const Icon = item.icon;

                let motionClass = "pointer-events-none translate-y-4 opacity-0";
                if (isCurrent) {
                  motionClass = "pointer-events-auto translate-y-0 opacity-100";
                } else if (isBefore) {
                  motionClass = "pointer-events-none -translate-y-4 opacity-0";
                }

                return (
                  <article
                    key={item.title}
                    aria-hidden={!isCurrent}
                    className={`flex transform-gpu flex-col justify-between rounded-3xl border border-[#A3E635]/80 bg-white p-4 transition-[opacity,transform] duration-250 ease-out will-change-[opacity,transform] sm:p-8 ${
                      isCurrent
                        ? "relative"
                        : "pointer-events-none absolute inset-0"
                    } lg:absolute lg:inset-0 ${motionClass}`}
                  >
                    <div className="grid items-center gap-3 sm:gap-6 md:grid-cols-12">
                      <div className="md:col-span-7">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[#111C14] text-[#A3E635] sm:h-11 sm:w-11">
                            <Icon size={18} />
                          </span>
                          <span className="rounded-full bg-[#A3E635] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#111C14] sm:px-3 sm:py-1 sm:text-xs">
                            0{stepNumber} / 0{WHY.length}
                          </span>
                        </div>

                        <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#3F6212] sm:mt-4 sm:text-[11px]">
                          {item.caption}
                        </p>
                        <h3 className="mt-0.5 text-lg font-bold tracking-tight text-[#111C14] sm:mt-1.5 sm:text-[26px]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#111C14]/75 sm:mt-2.5 sm:text-base">
                          {item.text}
                        </p>
                      </div>

                      <div className="md:col-span-5 [&_>div]:h-32 [&_>div]:sm:h-52">
                        <FeatureIllustration index={idx} active={isCurrent} />
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#EEF3EA] pt-2.5 text-[11px] text-[#111C14]/60 sm:mt-5 sm:pt-4 sm:text-xs">
                      <span className="truncate pr-2">
                        {stepNumber < WHY.length
                          ? `Scroll down for 0${stepNumber + 1} · ${WHY[idx + 1].title}`
                          : "All 6 pillars explored · Scroll up to rewind"}
                      </span>
                      <span className="shrink-0 font-bold text-[#111C14]">
                        0{stepNumber}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function RoadmapStepCard({
  step,
  index,
  milestone,
  isFinal,
  isEven,
  Icon,
}: {
  step: (typeof STEPS)[number];
  index: number;
  milestone: string;
  isFinal: boolean;
  isEven: boolean;
  Icon: (typeof STEPS)[number]["icon"];
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setRevealed(entry.isIntersecting || entry.boundingClientRect.top < 0);
        }
      },
      { rootMargin: "0px 0px -14% 0px", threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="relative grid items-center gap-4 py-5 md:grid-cols-12 md:py-7"
    >
      {/* Step Card */}
      <div
        className={`pl-16 md:col-span-5 md:pl-0 ${
          isEven ? "md:order-1" : "md:order-3"
        }`}
      >
        <article
          className={`group transform-gpu rounded-3xl border p-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] sm:p-6 ${
            revealed
              ? "translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-8 scale-[0.96] opacity-0"
          } ${
            isFinal
              ? "border-[#A3E635] bg-[#111C14] text-white shadow-[0_18px_40px_-22px_rgba(163,230,53,0.35)]"
              : "border-[#1F3124] bg-[#111C14] text-white hover:-translate-y-1 hover:border-[#A3E635]/75 active:-translate-y-1 active:border-[#A3E635]/75"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#A3E635]/15 text-[#A3E635] transition duration-300 group-hover:scale-105 group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:scale-105 group-active:bg-[#A3E635] group-active:text-[#111C14]">
              <Icon className="h-5 w-5" />
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#A3E635]">
              {milestone}
            </span>
          </div>

          <h3 className="mt-4 text-lg font-bold tracking-tight text-white">
            {step.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-white/75">
            {step.text}
          </p>

          <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full bg-[#A3E635] transition-all duration-500 ease-out ${
                revealed ? "w-full" : "w-0"
              }`}
            />
          </div>
        </article>
      </div>

      {/* Center Node (01 - 05) — reveals with scroll & rewinds on scroll up */}
      <div className="absolute left-0 top-1/2 flex -translate-y-1/2 items-center justify-center md:static md:order-2 md:col-span-2 md:translate-y-0">
        <div
          className={`relative z-10 flex h-12 w-12 transform-gpu items-center justify-center rounded-full border-4 border-[#EEF3EA] text-xs font-bold tabular-nums transition-all duration-500 ease-out ${
            revealed ? "scale-100 opacity-100" : "scale-50 opacity-0"
          } ${
            isFinal
              ? "bg-[#A3E635] text-[#111C14] ring-4 ring-[#A3E635]/30"
              : "bg-[#111C14] text-[#A3E635] ring-2 ring-[#A3E635]/40"
          }`}
        >
          0{index + 1}
        </div>
      </div>

      {/* Spacer */}
      <div
        className={`hidden md:col-span-5 md:block ${
          isEven ? "md:order-3" : "md:order-1"
        }`}
      />
    </div>
  );
}

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [threadProgress, setThreadProgress] = useState(0);

  const milestones = [
    "REQUESTED",
    "APPROVED",
    "SCHEDULED",
    "AWAITING_PAYMENT",
    "COMPLETED",
  ];

  useEffect(() => {
    let rafId = 0;

    function updateThread() {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.6;
      const end = rect.height - vh * 0.35;
      const current = start - rect.top;
      const ratio = Math.min(Math.max(current / Math.max(end, 1), 0), 1);
      setThreadProgress(ratio);
    }

    function onScroll() {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateThread();
      });
    }

    updateThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Continuous large S-curve connecting centers of nodes 01 -> 02 -> 03 -> 04 -> 05
  const windingPath =
    "M 500 100 C 900 150, 900 250, 500 300 C 100 350, 100 450, 500 500 C 900 550, 900 650, 500 700 C 100 750, 100 850, 500 900";

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[#DCE4D7] bg-[#EEF3EA] py-11 sm:py-14"
    >
      <style>{`
        @keyframes orbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes dashFlow {
          to { stroke-dashoffset: -64; }
        }
        .orbit-ring {
          animation: orbitSpin 14s linear infinite;
        }
        .thread-flow {
          animation: dashFlow 3s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .orbit-ring, .thread-flow { animation: none; }
        }
      `}</style>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Full-width How it works header card */}
        <div className="flex min-h-[260px] flex-col justify-between gap-6 rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white sm:min-h-[300px] sm:p-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
              How it works
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl lg:text-[44px]">
              Five steps from{" "}
              <span className="underline decoration-[#A3E635] decoration-2 underline-offset-4">
                doorstep
              </span>{" "}
              to verified recycling.
            </h2>
            <p className="mt-2.5 text-sm text-white/75 sm:text-base">
              Every weight, approval, payment, and recycling log stays synced
              across Customer, Operator, and Admin.
            </p>
          </div>

          <div className="flex items-center gap-4 self-start lg:self-end">
            <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#A3E635]/40 bg-white/5">
              <div className="orbit-ring absolute inset-1 rounded-full border border-dashed border-[#A3E635]/70" />
              <Recycle className="h-5 w-5 text-[#A3E635]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A3E635]">
                Verified Workflow
              </p>
              <p className="text-xs text-white/70">
                REQUESTED → PAID → COMPLETED
              </p>
            </div>
          </div>
        </div>

        {/* Connected Roadmap Steps */}
        <div className="relative mx-auto mt-10 max-w-6xl">
          {/* Mobile straight connected thread */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[23px] top-12 bottom-12 w-[2px] border-l-2 border-dashed border-[#3F6212]/35 md:hidden"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[23px] top-12 w-[2px] border-l-2 border-dashed border-[#65A30D] transition-[height] duration-200 ease-out md:hidden"
            style={{ height: `calc(${threadProgress * 100}% - 48px)` }}
          />

          {/* Desktop continuous large S-curve SVG thread */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
            fill="none"
          >
            <path
              d={windingPath}
              stroke="#3F6212"
              strokeOpacity="0.35"
              strokeWidth="3"
              strokeDasharray="10 10"
              vectorEffect="non-scaling-stroke"
              className="thread-flow"
            />
            <path
              d={windingPath}
              stroke="#65A30D"
              strokeWidth="3.5"
              strokeDasharray="10 10"
              pathLength={100}
              strokeDashoffset={100 - threadProgress * 100}
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="relative z-10 space-y-2 md:space-y-4">
            {STEPS.map((step, i) => (
              <RoadmapStepCard
                key={step.title}
                step={step}
                index={i}
                milestone={milestones[i]}
                isFinal={i === STEPS.length - 1}
                isEven={i % 2 === 0}
                Icon={step.icon}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function RecyclingAwareness() {
  const tips = [
    {
      icon: Layers,
      title: "Sort at the source",
      text: "Keeping paper, plastic, glass and metal apart makes recycling much easier and cleaner.",
      metric: "Zero cross-contamination",
    },
    {
      icon: Sparkles,
      title: "Rinse and dry",
      text: "A quick rinse of bottles and cans keeps other recyclables from being contaminated.",
      metric: "Cleaner recovery",
    },
    {
      icon: Recycle,
      title: "Compost food waste",
      text: "Turning kitchen waste into compost reduces landfill waste and gives you free plant food.",
      metric: "Lower landfill load",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#111C14] py-12 text-white sm:py-16">
      <div className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#A3E635]/12 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-stretch gap-7 px-4 sm:px-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-3xl border border-[#A3E635]/25 bg-[#16241A]/90 p-7">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
                Recycling awareness
              </div>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Reduce. Reuse. <span className="text-[#A3E635]">Recycle.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
                Metals and glass can be recycled again and again without losing
                quality, and recycling paper and plastic saves raw materials and
                energy.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/40 bg-[#A3E635]/10 px-4 py-2 text-xs font-semibold text-[#A3E635] sm:text-sm">
                <Leaf size={16} />
                Every correctly sorted kilogram helps
              </div>
              <Link
                href="/waste-categories"
                className="group inline-flex items-center gap-1.5 rounded-full bg-[#A3E635] px-4 py-2 text-xs font-bold text-[#111C14] transition hover:bg-[#BEF264] active:bg-[#BEF264] sm:text-sm"
              >
                Explore streams
                <ArrowUpRight className="h-4 w-4 arrow-tilt transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          {tips.map((tip, i) => (
            <Reveal key={tip.title} delay={i * 0.07} className="h-full">
              <article className="group flex h-full flex-col justify-between rounded-3xl border border-white/15 bg-[#16241A] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#A3E635]/75 hover:shadow-[0_18px_40px_-24px_rgba(163,230,53,0.3)] active:-translate-y-1 active:border-[#A3E635]/75">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#A3E635]/15 text-[#A3E635] transition duration-300 group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:bg-[#A3E635] group-active:text-[#111C14]">
                      <tip.icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#A3E635]">
                      TIP 0{i + 1}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold tracking-tight text-white">
                    {tip.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">
                    {tip.text}
                  </p>
                </div>

                <div className="mt-5 border-t border-white/10 pt-3 text-[11px] font-semibold text-[#A3E635]/90">
                  {tip.metric}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SortingGuide() {
  const binIcons = [Layers, Recycle, Leaf, ShieldCheck];

  return (
    <section className="border-b border-[#E3E8DF] bg-white py-11 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white sm:p-7 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
              Sorting guide
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              What goes where
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/75">
              A quick guide to separating your waste before pickup.
            </p>
          </div>

          <Link
            href="/waste-categories"
            className="group inline-flex w-fit items-center gap-2 rounded-full bg-[#A3E635] px-4 py-2 text-sm font-semibold text-[#111C14] transition hover:bg-[#BEF264] active:bg-[#BEF264]"
          >
            Check rates & rules
            <ArrowUpRight className="h-4 w-4 arrow-tilt transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5" />
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BINS.map((bin, i) => {
            const BinIcon = binIcons[i % binIcons.length];

            return (
              <Reveal key={bin.title} delay={i * 0.05} className="h-full">
                <article
                  className={`group flex h-full flex-col justify-between rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white transition duration-300 hover:-translate-y-1 hover:border-[#A3E635]/75 hover:shadow-[0_18px_40px_-24px_rgba(17,28,20,0.55)] active:-translate-y-1 active:border-[#A3E635]/75 ${bin.accent}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#A3E635]/15 text-[#A3E635] transition duration-300 group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:bg-[#A3E635] group-active:text-[#111C14]">
                        <BinIcon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
                        {bin.tag}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <h3 className="text-lg font-bold tracking-tight text-white">
                        {bin.title}
                      </h3>
                      <span className="text-xs font-bold tabular-nums text-white/35">
                        0{i + 1}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-white/75">
                      {bin.text}
                    </p>
                  </div>

                  <div className="mt-5 h-0.5 w-10 rounded-full bg-[#A3E635]/60 transition-all duration-300 group-hover:w-full group-hover:bg-[#A3E635] group-active:w-full group-active:bg-[#A3E635]" />
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="border-b border-[#DCE4D7] bg-[#EEF3EA] py-11 sm:py-14">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:items-start">
        <Reveal className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-[#1F3124] bg-[#111C14] p-7 text-white">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
              FAQ
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white">
              Frequently asked questions
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75">
              Clear answers on booking, weighing, payments, and recycling logs.
            </p>
            <div className="mt-6 border-t border-white/15 pt-5">
              <RequestPickupButton className="group btn btn-sm w-full rounded-full border-0 bg-[#A3E635] font-semibold text-[#111C14] hover:bg-[#BEF264]" />
            </div>
          </div>
        </Reveal>

        <div className="space-y-3 lg:col-span-8">
          {FAQ.map((item, i) => (
            <div
              key={item.q}
              className="collapse collapse-arrow rounded-2xl border border-[#DCE4D7] bg-white transition has-[:checked]:border-[#111C14] has-[:checked]:shadow-[0_14px_30px_-22px_rgba(17,28,20,0.35)]"
            >
              <input type="radio" name="faq" defaultChecked={i === 0} />
              <div className="collapse-title flex items-center gap-3 pr-10 text-base font-bold text-[#111C14]">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111C14] text-[11px] font-bold tabular-nums text-[#A3E635]">
                  {i + 1}
                </span>
                <span>{item.q}</span>
              </div>
              <div className="collapse-content pl-12 text-sm leading-relaxed text-[#111C14]/75">
                {item.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaBanner() {
  return (
    <section className="bg-[#F7F9F5] px-4 py-11 sm:px-6 sm:py-14">
      <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] px-8 py-10 text-white md:flex-row md:items-center md:px-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#A3E635]/15 blur-3xl" />

        <div className="relative max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
            Start in minutes
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">
            Ready for a cleaner home?
          </h2>
          <p className="mt-2 text-sm text-white/75 sm:text-base">
            Request your first pickup today and let us take care of the rest.
          </p>
        </div>

        <div className="relative flex flex-wrap items-center gap-3">
          <RequestPickupButton className="group btn border-0 bg-[#A3E635] font-semibold text-[#111C14] hover:bg-[#BEF264]" />
          <Link
            href="/services"
            className="group btn btn-outline border-white/25 text-white hover:border-[#A3E635] hover:bg-white/10 active:border-[#A3E635] active:bg-white/10"
          >
            Our services
            <ArrowUpRight className="h-4 w-4 arrow-tilt transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
