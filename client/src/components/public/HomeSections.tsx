import {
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
    color: "bg-blue-600",
    title: "Plastic and paper",
    text: "Clean and dry bottles, containers, newspapers and cardboard.",
  },
  {
    color: "bg-slate-500",
    title: "Glass and metal",
    text: "Bottles, jars, cans and metal scrap. Rinse them first.",
  },
  {
    color: "bg-green-600",
    title: "Organic waste",
    text: "Vegetable peels, fruit waste and garden trimmings for compost.",
  },
  {
    color: "bg-violet-600",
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
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading
          eyebrow="Why choose us"
          title="Waste collection without the hassle"
          subtitle="Everything you need to dispose of waste responsibly, from request to recycling."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.05}>
              <div className="h-full rounded-box border border-base-300 p-6 transition hover:shadow-md">
                <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
                  <item.icon size={24} />
                </div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm opacity-70">{item.text}</p>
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
    <section className="bg-base-200 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading eyebrow="How it works" title="Five simple steps" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.07}>
              <div className="relative h-full rounded-box bg-base-100 p-6 text-center shadow-sm">
                <span className="absolute -top-3 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-content">
                  {i + 1}
                </span>
                <div className="mx-auto mb-4 mt-2 inline-flex rounded-full bg-primary/10 p-4 text-primary">
                  <step.icon size={28} />
                </div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm opacity-70">{step.text}</p>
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
    <section className="bg-secondary py-16 text-secondary-content sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-wide text-accent">
            Recycling awareness
          </p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
            Reduce. Reuse. Recycle.
          </h2>
          <p className="mt-4 opacity-80">
            Metals and glass can be recycled again and again without losing
            quality, and recycling paper and plastic saves raw materials and
            energy. Small habits at home add up to a cleaner neighbourhood.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
            <Leaf size={18} className="text-accent" /> Every correctly sorted
            kilogram helps
          </div>
        </Reveal>
        <div className="space-y-4">
          {tips.map((tip, i) => (
            <Reveal key={tip.title} delay={i * 0.08}>
              <div className="rounded-box bg-white/10 p-5">
                <h3 className="font-semibold">{tip.title}</h3>
                <p className="mt-1 text-sm opacity-80">{tip.text}</p>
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
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading
          eyebrow="Sorting guide"
          title="What goes where"
          subtitle="A quick guide to separating your waste before pickup."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BINS.map((bin, i) => (
            <Reveal key={bin.title} delay={i * 0.06}>
              <div className="h-full overflow-hidden rounded-box border border-base-300">
                <div className={`${bin.color} h-3`} />
                <div className="p-5">
                  <h3 className="font-semibold">{bin.title}</h3>
                  <p className="mt-2 text-sm opacity-70">{bin.text}</p>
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
    <section className="bg-base-200 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4">
        <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
        <div className="space-y-3">
          {FAQ.map((item, i) => (
            <div
              key={item.q}
              className="collapse collapse-arrow border border-base-300 bg-base-100"
            >
              <input type="radio" name="faq" defaultChecked={i === 0} />
              <div className="collapse-title font-semibold">{item.q}</div>
              <div className="collapse-content text-sm opacity-80">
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
    <section className="bg-base-100 px-4 py-16">
      <div className="mx-auto max-w-5xl rounded-box bg-primary px-6 py-12 text-center text-primary-content">
        <h2 className="text-3xl font-bold">Ready for a cleaner home?</h2>
        <p className="mx-auto mt-3 max-w-xl opacity-90">
          Request your first pickup today and let us take care of the rest.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <RequestPickupButton className="btn btn-accent btn-lg" />
          <Link
            href="/services"
            className="btn btn-outline btn-lg border-white text-white hover:bg-white hover:text-primary"
          >
            Our services
          </Link>
        </div>
      </div>
    </section>
  );
}
