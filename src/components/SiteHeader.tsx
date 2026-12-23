"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, Phone, X } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#C9A227]/20 bg-[#0d0d0d]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-black p-0.5 ring-1 ring-[#C9A227]/70 transition-transform group-hover:scale-105">
            <Image
              src="/images/logo.jpg"
              alt={`${settings.spa_name} Logo`}
              fill
              sizes="48px"
              className="object-contain"
              priority
            />
          </div>
          <div>
            <span className="block font-[family-name:var(--font-cinzel)] text-base font-semibold tracking-wider text-[#f5f0e6] sm:text-lg">
              {settings.spa_name}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-[#C9A227]">
              Relax • Rejuvenate • Revive
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#f5f0e6]/85 transition-colors hover:text-[#D4AF37]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={`tel:${settings.phone_tel}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9A227] hover:text-[#e6cc7a]"
          >
            <Phone className="h-3.5 w-3.5" />
            {settings.phone}
          </a>
          <Link
            href="/book"
            className="rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0d0d0d] shadow-lg shadow-[#C9A227]/20 transition hover:brightness-110"
          >
            Book Now
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-[#C9A227]/30 p-2 text-[#C9A227] md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-[#C9A227]/20 bg-[#141414] px-4 py-5 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#f5f0e6] hover:bg-[#C9A227]/10 hover:text-[#D4AF37]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2.5 border-t border-[#C9A227]/15 pt-3">
              <a
                href={`tel:${settings.phone_tel}`}
                className="flex items-center justify-center gap-2 rounded-full border border-[#C9A227]/50 py-2.5 text-sm font-medium text-[#C9A227]"
              >
                <Phone className="h-4 w-4" /> Call {settings.phone}
              </a>
              <Link
                href="/book"
                onClick={() => setOpen(false)}
                className="rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] py-2.5 text-center text-sm font-semibold text-[#0d0d0d]"
              >
                Book Appointment
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
