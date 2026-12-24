import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-sora",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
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
      className={`${sora.variable} ${jakarta.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-base-100 font-sans text-base-content antialiased selection:bg-accent/25 selection:text-base-content">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            className:
              "!rounded-xl !border !border-base-300 !bg-base-200 !text-sm !font-medium !text-base-content !shadow-lg",
          }}
        />
      </body>
    </html>
  );
}
