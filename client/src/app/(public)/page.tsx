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
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <WhyChooseUs />
      <HowItWorks />
      <RecyclingAwareness />
      <SortingGuide />
      <Faq />
      <CtaBanner />
    </>
  );
}
