import Link from "next/link";
import Image from "next/image";
import { Clock, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

export default function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="border-t border-[#C9A227]/20 bg-[#080808] pt-14 pb-8 text-sm text-[#a69d8b]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative h-14 w-14 overflow-hidden rounded-xl bg-black p-0.5 ring-1 ring-[#C9A227]/70">
                <Image
                  src="/images/logo.jpg"
                  alt={settings.spa_name}
                  fill
                  sizes="56px"
                  className="object-contain"
                />
              </div>
              <div>
                <h3 className="font-[family-name:var(--font-cinzel)] text-lg font-semibold text-[#f5f0e6]">
                  {settings.spa_name}
                </h3>
                <p className="text-xs text-[#C9A227]">{settings.tagline}</p>
              </div>
            </div>
            <p className="leading-relaxed">{settings.sub_tagline}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
              Explore
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link href="/services" className="hover:text-[#f5f0e6]">
                  Spa Services
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-[#f5f0e6]">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-[#f5f0e6]">
                  Sanctuary Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#f5f0e6]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#f5f0e6]">
                  Contact &amp; Map
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
              Visit Us
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A227]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C9A227]" />
                <a
                  href={`tel:${settings.phone_tel}`}
                  className="text-[#f5f0e6] hover:text-[#D4AF37]"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#C9A227]" />
                <span>{settings.timings_label}</span>
              </li>
            </ul>
          </div>

          {/* Legal & Admin */}
          <div>
            <h4 className="mb-4 font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
              Policies &amp; Portal
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link href="/privacy" className="hover:text-[#f5f0e6]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#f5f0e6]">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-[#C9A227]/80 hover:text-[#D4AF37]">
                  Admin Dashboard →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="gold-divider my-8" />

        <div className="flex flex-col items-center justify-between gap-3 text-xs sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.spa_name}. All rights reserved.
          </p>
          <p className="text-[#a69d8b]">
            Powered by{" "}
            <a
              href="https://virtualagency.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D4AF37] hover:underline"
            >
              Virtual Agency
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
