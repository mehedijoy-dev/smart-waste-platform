import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/public/Reveal";
import RequestPickupButton from "@/components/public/RequestPickupButton";

export const metadata: Metadata = { title: "About Us | EcoCollect" };

const VALUES = [
  {
    title: "Transparency",
    text: "Clear prices, a visible status for every request and real recycling records.",
  },
  {
    title: "Convenience",
    text: "Request, track and pay online, without phone calls or paperwork.",
  },
  {
    title: "Responsibility",
    text: "We focus on sorting and recycling so less waste ends up in landfills.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-gradient-to-br from-base-200 to-base-100 py-14 text-center sm:py-20">
        <div className="mx-auto max-w-3xl px-4">
          <h1 className="text-4xl font-bold sm:text-5xl">About EcoCollect</h1>
          <p className="mt-4 text-lg opacity-75">
            We help households and businesses dispose of waste the right way.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-16 md:grid-cols-2">
        <Reveal>
          <h2 className="text-2xl font-bold">Our mission</h2>
          <p className="mt-3 opacity-80">
            Improper waste disposal harms our streets, water and health.
            EcoCollect makes the responsible choice the easy choice: a simple
            way to request waste collection, with a team that sorts and recycles
            what is collected.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="text-2xl font-bold">What we do</h2>
          <p className="mt-3 opacity-80">
            Customers request a pickup online. Our admin team approves it and
            assigns an operator, who collects the waste, records the actual
            weight and later records how much was recycled. Everything is
            visible to you at every step.
          </p>
        </Reveal>
      </section>

      <section className="bg-base-200 py-16">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 sm:grid-cols-3">
          {VALUES.map((value, i) => (
            <Reveal key={value.title} delay={i * 0.07}>
              <div className="h-full rounded-box bg-base-100 p-6 shadow-sm">
                <h3 className="font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm opacity-70">{value.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 py-16 text-center">
        <h2 className="text-2xl font-bold">Want to get started?</h2>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <RequestPickupButton className="btn btn-primary" />
          <Link href="/services" className="btn btn-outline">
            See our services
          </Link>
        </div>
      </section>
    </>
  );
}
