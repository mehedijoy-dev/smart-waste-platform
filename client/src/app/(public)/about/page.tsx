import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Recycle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import RequestPickupButton from "@/components/public/RequestPickupButton";
import Reveal from "@/components/public/Reveal";
import SectionHeading from "@/components/public/SectionHeading";

export const metadata: Metadata = { title: "About Us | EcoCollect" };

const VALUES = [
  {
    icon: Eye,
    title: "Transparency",
    text: "Clear prices, a visible status for every request and real recycling records.",
  },
  {
    icon: Sparkles,
    title: "Convenience",
    text: "Request, track and pay online, without phone calls or paperwork.",
  },
  {
    icon: Recycle,
    title: "Responsibility",
    text: "We focus on sorting and recycling so less waste ends up in landfills.",
  },
];

const WORKFLOW = [
  { step: "01", label: "Request online", detail: "Pick slot & waste type" },
  { step: "02", label: "Admin approval", detail: "Operator assigned" },
  { step: "03", label: "Actual weighing", detail: "Recorded at pickup" },
  { step: "04", label: "Recycling log", detail: "Visible in dashboard" },
];

export default function AboutPage() {
  return (
    <>
      {/* Editorial Dark Hero (matches ServicesPage) */}
      <section className="relative overflow-hidden border-b border-[#1F3124] bg-[#111C14] py-16 text-center text-white sm:py-22">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[38rem] -translate-x-1/2 rounded-full bg-[#A3E635]/15 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
            About EcoCollect
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            About EcoCollect
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
            We help households and businesses dispose of waste the right way.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <RequestPickupButton className="btn btn-lg rounded-full border-0 bg-[#A3E635] px-7 font-bold text-[#111C14] hover:bg-[#BEF264] active:bg-[#BEF264]">
              Request Pickup
            </RequestPickupButton>
            <Link
              href="/services"
              className="group btn btn-lg btn-outline rounded-full border-white/25 text-white hover:border-[#A3E635] hover:bg-white/10 active:border-[#A3E635] active:bg-white/10"
            >
              See our services
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Mission & What we do */}
      <section className="bg-[#F7F9F5] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Reveal>
              <div className="group flex h-full flex-col justify-between rounded-3xl border border-[#DCE4D7] bg-white p-6 transition duration-300 hover:-translate-y-0.5 hover:border-[#111C14]/30 active:-translate-y-0.5 active:border-[#111C14]/30 sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex rounded-2xl bg-[#111C14] p-3 text-[#A3E635] transition duration-300 group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:bg-[#A3E635] group-active:text-[#111C14]">
                      <ShieldCheck size={24} />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#111C14]/35">
                      01
                    </span>
                  </div>
                  <h2 className="mt-5 text-xl font-bold tracking-tight text-[#111C14]">
                    Our mission
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#111C14]/70">
                    Improper waste disposal harms our streets, water and health.
                    EcoCollect makes the responsible choice the easy choice: a
                    simple way to request waste collection, with a team that
                    sorts and recycles what is collected.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-[#EEF3EA] pt-4">
                  <span className="rounded-full bg-[#EEF3EA] px-3 py-1 text-xs font-semibold text-[#111C14]">
                    Verified recovery
                  </span>
                  <span className="rounded-full bg-[#A3E635]/20 px-3 py-1 text-xs font-bold text-[#3F6212]">
                    Zero guesswork
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <div className="group flex h-full flex-col justify-between rounded-3xl border border-[#DCE4D7] bg-white p-6 transition duration-300 hover:-translate-y-0.5 hover:border-[#111C14]/30 active:-translate-y-0.5 active:border-[#111C14]/30 sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex rounded-2xl bg-[#111C14] p-3 text-[#A3E635] transition duration-300 group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:bg-[#A3E635] group-active:text-[#111C14]">
                      <Recycle size={24} />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#111C14]/35">
                      02
                    </span>
                  </div>
                  <h2 className="mt-5 text-xl font-bold tracking-tight text-[#111C14]">
                    What we do
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#111C14]/70">
                    Customers request a pickup online. Our admin team approves
                    it and assigns an operator, who collects the waste, records
                    the actual weight and later records how much was recycled.
                    Everything is visible to you at every step.
                  </p>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-2 border-t border-[#EEF3EA] pt-4 lg:grid-cols-4">
                  {WORKFLOW.map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-[#DCE4D7] bg-[#F7F9F5] px-3 py-2"
                    >
                      <p className="font-mono text-[11px] font-bold text-[#3F6212]">
                        {item.step} · {item.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#111C14]/65">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Core Values Strip (matches Services Categories Strip) */}
      <section className="border-t border-[#DCE4D7] bg-[#EEF3EA] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Core Values"
            title="Built on accountability"
            subtitle="Clear pricing, verified weights, and traceable recycling in every pickup."
          />

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {VALUES.map((value, i) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.title} delay={i * 0.05}>
                  <div className="group flex h-full flex-col rounded-3xl border border-[#DCE4D7] bg-white p-6 transition duration-300 hover:-translate-y-0.5 hover:border-[#111C14]/30 active:-translate-y-0.5 active:border-[#111C14]/30 sm:p-7">
                    <div className="flex items-center justify-between">
                      <div className="inline-flex rounded-2xl bg-[#111C14] p-3 text-[#A3E635] transition duration-300 group-hover:bg-[#A3E635] group-hover:text-[#111C14] group-active:bg-[#A3E635] group-active:text-[#111C14]">
                        <Icon size={22} />
                      </div>
                      <span className="font-mono text-xs font-bold text-[#111C14]/35">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold tracking-tight text-[#111C14]">
                      {value.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#111C14]/70">
                      {value.text}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#1F3124] bg-[#111C14] px-6 py-6 text-white sm:flex-row sm:px-8">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <CheckCircle2 className="hidden h-5 w-5 shrink-0 text-[#A3E635] sm:block" />
              <div>
                <h3 className="text-base font-bold">Want to get started?</h3>
                <p className="text-xs text-white/70">
                  Book a doorstep pickup or check our services and categories.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <RequestPickupButton className="btn rounded-full border-0 bg-[#A3E635] px-6 font-bold text-[#111C14] hover:bg-[#BEF264] active:bg-[#BEF264]">
                Request Pickup
              </RequestPickupButton>
              <Link
                href="/services"
                className="group btn btn-outline rounded-full border-white/25 text-white hover:border-[#A3E635] hover:bg-white/10 active:border-[#A3E635] active:bg-white/10"
              >
                See our services
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
