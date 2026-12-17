import { Toaster } from "react-hot-toast";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "EcoCollect",
  description: "Smart waste collection and recycling platform",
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
      className={`${sora.variable} ${jakarta.variable}`}
    >
      <body className="bg-base-200 font-sans text-base-content antialiased">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
