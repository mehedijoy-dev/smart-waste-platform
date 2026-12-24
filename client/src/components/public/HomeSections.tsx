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
    text: "Pick your waste types, enter an estimated weight and choose a time. It takes a few minutes.",
  },
  {
    icon: Tag,
    title: "Clear pricing",
    text: "You see the price per kilogram before you book. The final fee is based on the real collected weight.",
  },
  {
    icon: BadgeCheck,
    title: "Verified operators",
    text: "Every pickup is handled by an operator assigned and approved by our team.",
  },
  {
    icon: LineChart,
    title: "Track every step",
    text: "Follow your request from approval to pickup, payment and recycling in one place.",
  },
  {
    icon: CreditCard,
    title: "Secure online payment",
    text: "Pay safely by card. A request is marked paid only after the payment is verified.",
  },
  {
    icon: Recycle,
    title: "Real recycling records",
    text: "See how much of your waste was recyclable and where it went.",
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
    swatch: "bg-[#0F766E]",
    tag: "Dry stream",
    title: "Plastic and paper",
    text: "Clean and dry bottles, containers, newspapers and cardboard.",
  },
  {
    swatch: "bg-[#334155]",
    tag: "Recoverable",
    title: "Glass and metal",
    text: "Bottles, jars, cans and metal scrap. Rinse them first.",
  },
  {
    swatch: "bg-[#15803D]",
    tag: "Compost",
    title: "Organic waste",
    text: "Vegetable peels, fruit waste and garden trimmings for compost.",
  },
  {
    swatch: "bg-[#0F241D]",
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
    <section className="bg-base-100 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Why choose us"
          title="Waste collection without the hassle"
          subtitle="Everything you need to dispose of waste responsibly, from request to recycling."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.05}>
              <div className="h-full rounded-2xl border border-base-300 bg-[#F4F7F5]/60 p-6 transition hover:border-[#0F766E]/50 hover:bg-base-100">
                <div className="mb-4 inline-flex rounded-xl border border-[#0F766E]/20 bg-base-100 p-3 text-[#0F766E]">
                  <item.icon size={22} />
                </div>
                <h3 className="text-base font-semibold text-[#0F241D]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0F241D]/70">
                  {item.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="border-y border-base-300/80 bg-[#F4F7F5] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="How it works"
          title="Five simple steps"
          subtitle="Transparent milestones from booking to verified recycling."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.07}>
              <div className="relative flex h-full flex-col rounded-2xl border border-base-300 bg-base-100 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0F766E] text-xs font-bold tabular-nums text-white">
                    0{i + 1}
                  </span>
                  <div className="inline-flex rounded-xl bg-[#F4F7F5] p-2.5 text-[#0F766E]">
                    <step.icon size={20} />
                  </div>
                </div>
                <h3 className="text-base font-semibold text-[#0F241D]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0F241D]/70">
                  {step.text}
                </p>
              </div>
            </Reveal>
          ))}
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
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5EEAD4]">
            Recycling awareness
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Reduce. Reuse. Recycle.
          </h2>
          <p className="mt-4 leading-relaxed text-[#F4F7F5]/80">
            Metals and glass can be recycled again and again without losing
            quality, and recycling paper and plastic saves raw materials and
            energy. Small habits at home add up to a cleaner neighbourhood.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-[#F4F7F5]">
            <Leaf size={17} className="text-[#5EEAD4]" />
            Every correctly sorted kilogram helps
          </div>
        </Reveal>
        <div className="space-y-4">
          {tips.map((tip, i) => (
            <Reveal key={tip.title} delay={i * 0.08}>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h3 className="font-semibold text-white">{tip.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#F4F7F5]/75">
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
    <section className="bg-base-100 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Sorting guide"
          title="What goes where"
          subtitle="A quick guide to separating your waste before pickup."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BINS.map((bin, i) => (
            <Reveal key={bin.title} delay={i * 0.06}>
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-[#F4F7F5]/50">
                <div className={`${bin.swatch} h-2.5 w-full`} />
                <div className="flex flex-1 flex-col p-5">
                  <span className="w-fit rounded-full border border-base-300 bg-base-100 px-2.5 py-0.5 text-[11px] font-medium text-[#0F766E]">
                    {bin.tag}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-[#0F241D]">
                    {bin.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#0F241D]/70">
                    {bin.text}
                  </p>
                </div>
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
    <section className="border-t border-base-300/80 bg-[#F4F7F5] py-16 sm:py-20">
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
              className="collapse collapse-arrow rounded-2xl border border-base-300 bg-base-100"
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
    <section className="bg-base-100 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-5xl rounded-3xl border border-[#0F766E]/20 bg-[#0F766E] px-6 py-12 text-center text-white sm:px-10">
        <h2 className="text-3xl font-bold tracking-tight">
          Ready for a cleaner home?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
          Request your first pickup today and let us take care of the rest.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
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
