import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSettings } from "@/lib/db";
import ContactFormClient from "@/components/ContactFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Location",
  description:
    "Visit Sukun Spa in Delhi. Call +91 73033 71420, chat on WhatsApp, or view directions on Google Maps.",
};

export default async function ContactPage() {
  const settings = await getSettings();
  const waUrl = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
    `Hi ${settings.spa_name}, I have a question about booking a spa session.`
  )}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
          Get In Touch
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-playfair)] text-4xl font-semibold text-white">
          Visit Our Delhi Sanctuary
        </h1>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="luxury-card space-y-5 rounded-2xl p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]" />
              <div>
                <h2 className="text-sm font-semibold text-white">Address</h2>
                <p className="mt-1 text-sm text-[#a69d8b]">{settings.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Phone / Concierge
                </h2>
                <a
                  href={`tel:${settings.phone_tel}`}
                  className="mt-1 block text-sm text-[#D4AF37] hover:underline"
                >
                  {settings.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]" />
              <div>
                <h2 className="text-sm font-semibold text-white">Timings</h2>
                <p className="mt-1 text-sm text-[#a69d8b]">
                  {settings.timings_label}
                </p>
              </div>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
            </a>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#C9A227]/30">
            <iframe
              title="Spa Location Map"
              src={settings.map_embed_url}
              className="h-72 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <ContactFormClient />
      </div>
    </div>
  );
}
