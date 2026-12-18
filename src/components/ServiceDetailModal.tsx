"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, MessageCircle, X } from "lucide-react";
import type { ServiceItem, SiteSettings } from "@/lib/types";
import { ServiceIcon } from "./ServiceIcon";

export default function ServiceDetailModal({
  service,
  settings,
  onClose,
}: {
  service: ServiceItem | null;
  settings: SiteSettings;
  onClose: () => void;
}) {
  if (!service) return null;

  const waUrl = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
    `Hi ${settings.spa_name}, I want to book a ${service.name}.`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#C9A227]/40 bg-[#141414] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-10 rounded-full bg-black/70 p-2 text-[#f5f0e6] hover:text-[#D4AF37]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative h-56 w-full sm:h-64">
          <Image
            src={service.image_url}
            alt={service.name}
            fill
            sizes="(max-width: 768px) 100vw, 672px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/30 to-transparent" />
          <div className="absolute bottom-4 left-6 flex items-center gap-3">
            <div className="rounded-full border border-[#C9A227]/50 bg-[#0d0d0d]/85 p-2.5">
              <ServiceIcon name={service.icon} className="h-5 w-5 text-[#D4AF37]" />
            </div>
            <h3 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold text-white">
              {service.name}
            </h3>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <p className="leading-relaxed text-[#d6d0c4]">
            {service.full_description}
          </p>

          {service.benefits.length > 0 && (
            <div>
              <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
                Key Benefits
              </h4>
              <ul className="grid gap-2 sm:grid-cols-2">
                {service.benefits.map((b) => (
                  <li key={b} className="flex items-center gap-2 text-sm text-[#f5f0e6]">
                    <Check className="h-4 w-4 shrink-0 text-[#C9A227]" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
              Durations &amp; Pricing
            </h4>
            <div className="grid grid-cols-3 gap-3">
              {service.durations.map((d) => (
                <div
                  key={d.minutes}
                  className="rounded-xl border border-[#C9A227]/25 bg-[#0d0d0d] p-3 text-center"
                >
                  <div className="text-xs text-[#a69d8b]">{d.minutes} Min</div>
                  <div className="mt-1 font-[family-name:var(--font-cinzel)] text-lg font-semibold text-[#D4AF37]">
                    ₹{d.price.toLocaleString("en-IN")}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Link
              href={`/book?service=${service.slug}`}
              onClick={onClose}
              className="flex-1 rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] py-3 text-center text-sm font-semibold text-[#0d0d0d] transition hover:brightness-110"
            >
              Book This Ritual
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full border border-[#C9A227]/40 px-5 py-3 text-sm font-medium text-[#f5f0e6] hover:border-[#D4AF37] hover:text-[#D4AF37]"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" />
              Book on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
