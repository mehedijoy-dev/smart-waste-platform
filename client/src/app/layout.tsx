import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Toaster } from "react-hot-toast";
import AuthToastListener from "@/components/AuthToastListener";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "EcoCollect — Smart Waste & Recycling Platform",
    template: "%s | EcoCollect",
  },
  description:
    "Schedule pickups, track operators, settle payments, and monitor verified recycling impact.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="ecocollect"
      className={`${inter.variable} ${spaceGrotesk.variable} scroll-smooth`}
    >
      <body className="min-h-dvh overflow-x-clip bg-base-100 font-sans text-base-content antialiased selection:bg-primary/30 selection:text-base-content">
        <AuthToastListener />
        {children}
        <Toaster
          position="top-right"
          containerStyle={{ zIndex: 99999 }}
          toastOptions={{
            duration: 3500,
            className:
              "!rounded-2xl !border !border-base-300 !bg-base-100 !text-sm !font-medium !text-base-content !shadow-lg",
          }}
        />
      </body>
    </html>
  );
}
