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
  },
  {
    icon: Tag,
    title: "Clear pricing",
    text: "Per-kilogram rates stay visible before booking; final billing follows real collected weight.",
  },
  {
    icon: BadgeCheck,
    title: "Verified operators",
    text: "Every pickup is assigned and approved by our operations team.",
  },
  {
    icon: LineChart,
    title: "Track every step",
    text: "Follow approval, pickup, payment, and recycling logs in one place.",
  },
  {
    icon: CreditCard,
    title: "Secure online payment",
    text: "Card settlement is verified before marking a request complete.",
  },
  {
    icon: Recycle,
    title: "Real recycling records",
    text: "See recyclable vs. residual breakdown after collection.",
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

export function WhyChooseUs() {
  return (
    <section className="border-y border-[#E3E8DF] bg-white py-11 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
          <Reveal className="lg:col-span-4">
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] p-7 text-white sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#A3E635]/15 blur-3xl" />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/30 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A3E635]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
                  Why choose us
                </div>

                <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-[34px]">
                  Waste collection{" "}
                  <span className="text-[#A3E635]">without the hassle</span>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-white/75">
                  Built around verifiable weights, assigned operators, and clear
                  recycling records from pickup to settlement.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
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
              </div>

              <div className="relative mt-8 border-t border-white/15 pt-5">
                <div className="flex items-center justify-between text-xs text-white/70">
                  <span>Zero surprise surcharges</span>
                  <span className="font-semibold text-[#A3E635]">100%</span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-full rounded-full bg-[#A3E635]" />
                </div>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {WHY.map((item, i) => {
              const isAccentTile = i === 0 || i === WHY.length - 1;

              return (
                <Reveal key={item.title} delay={i * 0.04} className="h-full">
                  <article
                    className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border p-6 transition duration-300 hover:-translate-y-1 active:-translate-y-1 ${
                      isAccentTile
                        ? "border-[#1F3124] bg-[#111C14] text-white hover:border-[#A3E635]/80 active:border-[#A3E635]/80"
                        : "border-[#DCE4D7] bg-[#F7F9F5] text-[#111C14] hover:border-[#111C14]/35 hover:bg-white hover:shadow-[0_18px_40px_-24px_rgba(17,28,20,0.22)] active:border-[#111C14]/35 active:bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-105 group-active:scale-105 ${
                            isAccentTile
                              ? "bg-[#A3E635] text-[#111C14]"
                              : "bg-white text-[#111C14] ring-1 ring-[#DCE4D7] group-hover:bg-[#111C14] group-hover:text-[#A3E635] group-active:bg-[#111C14] group-active:text-[#A3E635]"
                          }`}
                        >
                          <item.icon size={20} />
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                            isAccentTile
                              ? "bg-white/10 text-[#A3E635]"
                              : "bg-white text-[#111C14]/60 ring-1 ring-[#E3E8DF]"
                          }`}
                        >
                          0{i + 1}
                        </span>
                      </div>

                      <h3 className="mt-6 text-lg font-bold tracking-tight">
                        {item.title}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-relaxed ${
                          isAccentTile ? "text-white/75" : "text-[#111C14]/70"
                        }`}
                      >
                        {item.text}
                      </p>
                    </div>

                    <div
                      className={`mt-6 h-0.5 w-10 rounded-full transition-all duration-300 group-hover:w-full group-active:w-full ${
                        isAccentTile
                          ? "bg-[#A3E635]"
                          : "bg-[#111C14]/15 group-hover:bg-[#A3E635] group-active:bg-[#A3E635]"
                      }`}
                    />
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const milestones = [
    "REQUESTED",
    "APPROVED",
    "SCHEDULED",
    "AWAITING_PAYMENT",
    "COMPLETED",
  ];

  return (
    <section className="relative overflow-hidden border-b border-[#DCE4D7] bg-[#EEF3EA] py-11 sm:py-14">
      <style>{`
        @keyframes howFlowSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(350%); }
        }
        @keyframes orbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes floatCard {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        .how-flow-bar {
          animation: howFlowSweep 4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .orbit-ring {
          animation: orbitSpin 14s linear infinite;
        }
        .step-float:hover, .step-float:active {
          animation: floatCard 1.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .how-flow-bar, .orbit-ring, .step-float:hover, .step-float:active { animation: none; }
        }
      `}</style>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white sm:p-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#A3E635]" />
              How it works
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-[42px]">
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

        <div className="relative mt-8">
          <div className="pointer-events-none relative hidden lg:block">
            <div className="h-[2px] w-full translate-y-5 overflow-hidden rounded-full bg-[#CBD5C4]">
              <div className="how-flow-bar h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-[#A3E635] to-transparent" />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step, i) => {
              const isFinal = i === STEPS.length - 1;

              return (
                <Reveal key={step.title} delay={i * 0.07} className="h-full">
                  <div className="step-float group relative flex h-full flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border-4 border-[#EEF3EA] text-xs font-bold tabular-nums transition duration-300 group-hover:scale-110 group-active:scale-110 ${
                          isFinal
                            ? "bg-[#A3E635] text-[#111C14] shadow-[0_0_0_4px_rgba(163,230,53,0.28)]"
                            : "bg-[#111C14] text-[#A3E635] group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:bg-[#A3E635] group-active:text-[#111C14]"
                        }`}
                      >
                        0{i + 1}
                      </div>

                      <span className="rounded-full border border-[#DCE4D7] bg-white px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#111C14]/70 transition group-hover:border-[#111C14]/35 group-hover:text-[#111C14]">
                        {milestones[i]}
                      </span>
                    </div>

                    <article
                      className={`mt-4 flex flex-1 flex-col justify-between rounded-3xl border p-5 transition-all duration-300 group-hover:-translate-y-1.5 group-active:-translate-y-1.5 ${
                        isFinal
                          ? "border-[#A3E635]/70 bg-[#111C14] text-white shadow-[0_18px_40px_-20px_rgba(163,230,53,0.38)]"
                          : "border-[#1F3124] bg-[#111C14] text-white hover:border-[#A3E635]/75 hover:shadow-[0_18px_38px_-24px_rgba(17,28,20,0.6)] active:border-[#A3E635]/75"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#A3E635]/15 text-[#A3E635] transition duration-300 group-hover:rotate-6 group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:rotate-6 group-active:bg-[#A3E635] group-active:text-[#111C14]">
                            <step.icon className="h-5 w-5" />
                          </span>
                          <span className="text-[11px] font-semibold text-white/40">
                            0{i + 1}/05
                          </span>
                        </div>

                        <h3 className="mt-4 text-base font-bold tracking-tight text-white">
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-white/75">
                          {step.text}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center gap-1.5">
                        {STEPS.map((_, dotIdx) => (
                          <span
                            key={dotIdx}
                            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                              dotIdx <= i
                                ? "bg-[#A3E635]"
                                : "bg-white/15 group-hover:bg-white/30"
                            }`}
                          />
                        ))}
                      </div>
                    </article>
                  </div>
                </Reveal>
              );
            })}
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
