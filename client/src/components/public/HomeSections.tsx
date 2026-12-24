import {
  ArrowUpRight,
  BadgeCheck,
  ClipboardList,
  CreditCard,
  Leaf,
  LineChart,
  Recycle,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import Link from "next/link";
import RequestPickupButton from "./RequestPickupButton";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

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
    accent: "border-t-4 border-t-[#0F766E]",
    tag: "Dry stream",
    title: "Plastic and paper",
    text: "Clean and dry bottles, containers, newspapers and cardboard.",
  },
  {
    accent: "border-t-4 border-t-[#334155]",
    tag: "Recoverable",
    title: "Glass and metal",
    text: "Bottles, jars, cans and metal scrap. Rinse them first.",
  },
  {
    accent: "border-t-4 border-t-[#15803D]",
    tag: "Compost",
    title: "Organic waste",
    text: "Vegetable peels, fruit waste and garden trimmings for compost.",
  },
  {
    accent: "border-t-4 border-t-[#0F241D]",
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
    <section className="bg-[#F4F7F5] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 overflow-hidden rounded-3xl border border-base-300 bg-base-100 lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-[#0F766E] p-8 text-white lg:col-span-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#99F6E4]">
                Why choose us
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">
                Waste collection without the hassle
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                Built around verifiable weights, assigned operators, and clear
                recycling records.
              </p>
            </div>
            <div className="mt-8 border-t border-white/15 pt-5 text-xs text-white/85">
              Zero surprise surcharges • Audit-ready logs
            </div>
          </div>

          <div className="grid divide-y divide-base-300/80 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-8 lg:grid-cols-3">
            {WHY.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.04}>
                <div className="flex h-full flex-col justify-between border-b border-base-300/70 p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F7F5] text-[#0F766E]">
                        <item.icon size={20} />
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-[#0F241D]/40">
                        0{i + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-semibold text-[#0F241D]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#0F241D]/70">
                      {item.text}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="bg-base-100 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="How it works"
          title="Five simple steps"
          subtitle="Transparent milestones from booking to verified recycling."
        />

        <div className="relative mt-12">
          <div className="hidden h-px w-full bg-base-300 lg:block lg:translate-y-5" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.06}>
                <div className="relative flex flex-col">
                  <div className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border-4 border-base-100 bg-[#0F766E] text-xs font-bold tabular-nums text-white">
                    {i + 1}
                  </div>
                  <div className="mt-4 flex-1 rounded-2xl border border-base-300/80 bg-[#F4F7F5]/70 p-5">
                    <step.icon className="h-5 w-5 text-[#0F766E]" />
                    <h3 className="mt-3 text-base font-semibold text-[#0F241D]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#0F241D]/70">
                      {step.text}
                    </p>
                  </div>
                </div>
              </Reveal>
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
      title: "Sort at the source",
      text: "Keeping paper, plastic, glass and metal apart makes recycling much easier and cleaner.",
    },
    {
      title: "Rinse and dry",
      text: "A quick rinse of bottles and cans keeps other recyclables from being contaminated.",
    },
    {
      title: "Compost food waste",
      text: "Turning kitchen waste into compost reduces landfill waste and gives you free plant food.",
    },
  ];

  return (
    <section className="bg-[#0F241D] py-16 text-[#F4F7F5] sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5EEAD4]">
            Recycling awareness
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Reduce. Reuse. Recycle.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#F4F7F5]/80 sm:text-base">
            Metals and glass can be recycled again and again without losing
            quality, and recycling paper and plastic saves raw materials and
            energy.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-[#F4F7F5]">
            <Leaf size={17} className="text-[#5EEAD4]" />
            Every correctly sorted kilogram helps
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          {tips.map((tip, i) => (
            <Reveal key={tip.title} delay={i * 0.07}>
              <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-5">
                <span className="text-xs font-semibold tabular-nums text-[#5EEAD4]">
                  TIP 0{i + 1}
                </span>
                <h3 className="mt-3 font-semibold text-white">{tip.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F4F7F5]/75">
                  {tip.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SortingGuide() {
  return (
    <section className="bg-[#F4F7F5] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Sorting guide"
          title="What goes where"
          subtitle="A quick guide to separating your waste before pickup."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BINS.map((bin, i) => (
            <Reveal key={bin.title} delay={i * 0.05}>
              <div
                className={`flex h-full flex-col rounded-2xl border border-base-300 bg-base-100 p-6 ${bin.accent}`}
              >
                <span className="w-fit rounded-full bg-[#F4F7F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
                  {bin.tag}
                </span>
                <h3 className="mt-4 text-base font-semibold text-[#0F241D]">
                  {bin.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0F241D]/70">
                  {bin.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="bg-base-100 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="FAQ"
          title="Frequently asked questions"
          subtitle="Clear answers on booking, weighing, payments, and recycling logs."
        />
        <div className="mt-8 space-y-3">
          {FAQ.map((item, i) => (
            <div
              key={item.q}
              className="collapse collapse-arrow rounded-2xl border border-base-300 bg-[#F4F7F5]/60"
            >
              <input type="radio" name="faq" defaultChecked={i === 0} />
              <div className="collapse-title font-semibold text-[#0F241D]">
                {item.q}
              </div>
              <div className="collapse-content text-sm leading-relaxed text-[#0F241D]/75">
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
    <section className="bg-[#F4F7F5] px-4 py-16 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl bg-[#0F766E] px-8 py-12 text-white md:flex-row md:items-center md:px-12">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#99F6E4]">
            Start in minutes
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Ready for a cleaner home?
          </h2>
          <p className="mt-2 text-sm text-white/85 sm:text-base">
            Request your first pickup today and let us take care of the rest.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <RequestPickupButton className="btn border-0 bg-white text-[#0F241D] hover:bg-[#F4F7F5]" />
          <Link
            href="/services"
            className="btn btn-outline border-white/40 text-white hover:border-white hover:bg-white/10"
          >
            Our services
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
