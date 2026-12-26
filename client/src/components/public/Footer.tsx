"use client";

import { Mail, MapPin, Phone, Recycle } from "lucide-react";
import Link from "next/link";
import { useCategories } from "@/lib/use-categories";

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="rounded-full border border-white/15 bg-white/5 p-2.5 text-white/80 transition duration-200 hover:-translate-y-0.5 hover:border-[#A3E635] hover:bg-[#A3E635] hover:text-[#111C14] active:-translate-y-0.5 active:border-[#A3E635] active:bg-[#A3E635] active:text-[#111C14]"
    >
      {children}
    </a>
  );
}

const stroke = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export default function Footer() {
  const { categories } = useCategories();

  return (
    <footer className="relative overflow-hidden border-t border-[#1F3124] bg-[#111C14] text-[#F4F7F5]">
      <div className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#A3E635]/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-7 px-4 py-10 sm:grid-cols-2 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-12">
        {/* Brand & Socials */}
        <div className="border-b border-white/10 pb-6 sm:col-span-2 lg:col-span-4 lg:border-b-0 lg:pb-0 lg:pr-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-white"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#A3E635] text-[#111C14]">
              <Recycle size={19} />
            </span>
            EcoCollect
          </Link>
          <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-white/70">
            EcoCollect makes waste collection simple. Request a pickup, track it
            online and know exactly how your waste was recycled.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <SocialLink href="https://facebook.com" label="Facebook">
              <svg {...stroke}>
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </SocialLink>
            <SocialLink href="https://instagram.com" label="Instagram">
              <svg {...stroke}>
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </SocialLink>
            <SocialLink href="https://linkedin.com" label="LinkedIn">
              <svg {...stroke}>
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </SocialLink>
            <SocialLink href="https://x.com" label="X">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </SocialLink>
          </div>
        </div>

        {/* Links + Categories (2-col on mobile for compact stacking) */}
        <div className="grid grid-cols-2 gap-6 border-b border-white/10 pb-6 sm:col-span-1 sm:border-b-0 sm:pb-0 lg:col-span-5">
          <div>
            <h3 className="mb-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              Quick links
            </h3>
            <ul className="space-y-2 text-sm text-white/75">
              {[
                { href: "/", label: "Home" },
                { href: "/about", label: "About Us" },
                { href: "/services", label: "Services" },
                { href: "/waste-categories", label: "Categories" },
                { href: "/login", label: "Login" },
                { href: "/register", label: "Register" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition hover:text-[#A3E635] active:text-[#A3E635]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              Waste categories
            </h3>
            <ul className="space-y-2 text-sm text-white/75">
              {categories.slice(0, 6).map((category) => (
                <li key={category._id}>
                  <Link
                    href={`/waste-categories?open=${category._id}`}
                    className="transition hover:text-[#A3E635] active:text-[#A3E635]"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <li>
                  <Link
                    href="/waste-categories"
                    className="transition hover:text-[#A3E635] active:text-[#A3E635]"
                  >
                    View all categories
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Contact Card */}
        <div className="sm:col-span-1 lg:col-span-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="mb-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-[#A3E635]" />
                <span>Tejgaon, Dhaka</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-[#A3E635]" />
                <a
                  href="mailto:support@ecocollect.com"
                  className="break-all transition hover:text-[#A3E635] active:text-[#A3E635]"
                >
                  support@ecocollect.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-[#A3E635]" />
                <a
                  href="tel:+8801700000000"
                  className="transition hover:text-[#A3E635] active:text-[#A3E635]"
                >
                  +880 1700-000000
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2.5 px-4 py-4 text-center text-xs text-white/65 sm:flex-row sm:px-6 sm:py-5 sm:text-left sm:text-sm">
          <p>© 2026 EcoCollect. All rights reserved.</p>
          <div className="flex gap-5">
            <Link
              href="/privacy"
              className="transition hover:text-[#A3E635] active:text-[#A3E635]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition hover:text-[#A3E635] active:text-[#A3E635]"
            >
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
