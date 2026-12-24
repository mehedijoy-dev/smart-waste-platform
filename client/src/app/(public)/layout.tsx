import type { Metadata } from "next";
import CategoriesSection from "@/components/public/CategoriesSection";
import HeroSection from "@/components/public/HeroSection";
import {
  CtaBanner,
  Faq,
  HowItWorks,
  RecyclingAwareness,
  SortingGuide,
  WhyChooseUs,
} from "@/components/public/HomeSections";

export const metadata: Metadata = {
  title: "EcoCollect | Smart waste collection and recycling",
  description:
    "Schedule doorstep pickups, track verified operators, settle transparent payments, and measure recycling impact.",
};

export default function HomePage() {
  return (
    <main className="flex flex-col divide-y divide-base-300/70 bg-base-100">
      <HeroSection />
      <CategoriesSection />
      <WhyChooseUs />
      <HowItWorks />
      <RecyclingAwareness />
      <SortingGuide />
      <Faq />
      <CtaBanner />
    </main>
  );
}
