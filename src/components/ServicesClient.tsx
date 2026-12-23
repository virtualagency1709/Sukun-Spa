"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { ALL_SPA_OFFERINGS } from "@/lib/seed-data";
import { ServiceIcon } from "./ServiceIcon";
import ServiceDetailModal from "./ServiceDetailModal";

export default function ServicesClient({
  services,
  settings,
}: {
  services: ServiceItem[];
  settings: SiteSettings;
}) {
  const [selected, setSelected] = useState<ServiceItem | null>(null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
          Wellness Menu
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-playfair)] text-4xl font-semibold text-white sm:text-5xl">
          Our Spa &amp; Massage Therapies
        </h1>
        <p className="mt-3 text-sm text-[#a69d8b]">
          Every session includes complimentary herbal tea, steam-warmed towels,
          and tailored pressure consultation.
        </p>
      </div>

      <div className="mt-14 grid gap-8 md:grid-cols-2">
        {services.map((s) => (
          <div
            key={s.id}
            className="luxury-card flex flex-col overflow-hidden rounded-2xl sm:flex-row"
          >
            <div className="relative h-52 w-full shrink-0 sm:h-auto sm:w-48">
              <Image
                src={s.image_url}
                alt={s.name}
                fill
                sizes="(max-width: 640px) 100vw, 192px"
                className="object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <ServiceIcon name={s.icon} className="h-5 w-5 text-[#D4AF37]" />
                  <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold text-white">
                    {s.name}
                  </h2>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#a69d8b]">
                  {s.short_description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {s.durations.map((d) => (
                    <span
                      key={d.minutes}
                      className="rounded-lg border border-[#C9A227]/25 bg-[#0d0d0d] px-2.5 py-1 text-xs text-[#f5f0e6]"
                    >
                      {d.minutes}m •{" "}
                      <strong className="text-[#D4AF37]">
                        ₹{d.price.toLocaleString("en-IN")}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3 pt-3">
                <Link
                  href={`/book?service=${s.slug}`}
                  className="rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] px-5 py-2 text-xs font-semibold text-[#0d0d0d]"
                >
                  Book Now
                </Link>
                <button
                  type="button"
                  onClick={() => setSelected(s)}
                  className="rounded-full border border-[#C9A227]/40 px-4 py-2 text-xs font-medium text-[#f5f0e6] hover:border-[#D4AF37]"
                >
                  Details &amp; Benefits
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="luxury-card mt-12 rounded-2xl p-6 sm:p-8">
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold text-white">
          Complete Directory of Services &amp; Facilities
        </h2>
        <p className="mt-1 text-xs text-[#a69d8b]">
          Open 24 Hours • Private Suites • Couples, Groups &amp; Spa Parties
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {ALL_SPA_OFFERINGS.map((item) => (
            <Link
              key={item}
              href="/book"
              className="rounded-full border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-2 text-xs text-[#f5f0e6] transition hover:border-[#D4AF37] hover:bg-[#C9A227]/15 hover:text-[#D4AF37]"
            >
              {item}
            </Link>
          ))}
        </div>
      </div>

      <ServiceDetailModal
        service={selected}
        settings={settings}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
