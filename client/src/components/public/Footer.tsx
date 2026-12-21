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
      className="rounded-full bg-white/10 p-2.5 transition hover:bg-primary"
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
    <footer className="bg-secondary text-secondary-content">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <span className="rounded-lg bg-primary p-1.5 text-primary-content">
              <Recycle size={20} />
            </span>
            EcoCollect
          </Link>
          <p className="mt-4 text-sm opacity-80">
            EcoCollect makes waste collection simple. Request a pickup, track it
            online and know exactly how your waste was recycled.
          </p>
          <div className="mt-5 flex gap-3">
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

        <div>
          <h3 className="mb-4 font-semibold">Quick links</h3>
          <ul className="space-y-2 text-sm opacity-80">
            <li>
              <Link href="/" className="hover:text-accent">
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-accent">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-accent">
                Services
              </Link>
            </li>
            <li>
              <Link href="/waste-categories" className="hover:text-accent">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-accent">
                Login
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-accent">
                Register
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold">Waste categories</h3>
          <ul className="space-y-2 text-sm opacity-80">
            {categories.slice(0, 6).map((category) => (
              <li key={category._id}>
                <Link
                  href={`/waste-categories?open=${category._id}`}
                  className="hover:text-accent"
                >
                  {category.name}
                </Link>
              </li>
            ))}
            {categories.length === 0 && (
              <li>
                <Link href="/waste-categories" className="hover:text-accent">
                  View all categories
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold">Contact</h3>
          <ul className="space-y-3 text-sm opacity-80">
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0" /> Agrabad
              Commercial Area, Chattogram
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} className="shrink-0" /> support@ecocollect.com
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="shrink-0" /> +880 1700-000000
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-sm opacity-80 sm:flex-row">
          <p>© {new Date().getFullYear()} EcoCollect. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-accent">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-accent">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
