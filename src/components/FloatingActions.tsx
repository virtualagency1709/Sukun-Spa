"use client";

import { MessageCircle, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

export default function FloatingActions({
  settings,
  serviceName,
}: {
  settings: SiteSettings;
  serviceName?: string;
}) {
  const prefilled = serviceName
    ? `Hi ${settings.spa_name}, I want to book a ${serviceName}.`
    : `Hi ${settings.spa_name}, I want to book a spa appointment.`;

  const waUrl = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
    prefilled
  )}`;

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col gap-3 sm:right-6 sm:bottom-6">
      <a
        href={`tel:${settings.phone_tel}`}
        aria-label="Call Spa Now"
        className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C9A227]/60 bg-[#141414] text-[#D4AF37] shadow-xl transition hover:scale-110 hover:bg-[#C9A227] hover:text-[#0d0d0d]"
      >
        <Phone className="h-5 w-5" />
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition hover:scale-110"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </div>
  );
}
