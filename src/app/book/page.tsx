import type { Metadata } from "next";
import { getOffers, getServices, getSettings } from "@/lib/db";
import { getNowInDelhi } from "@/lib/slots";
import BookingWidget from "@/components/BookingWidget";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Appointment",
  description:
    "Reserve your spa session online with real-time slot availability and instant WhatsApp confirmation.",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const sp = await searchParams;
  const [services, offers, settings] = await Promise.all([
    getServices(false),
    getOffers(false),
    getSettings(),
  ]);

  const { dateStr } = getNowInDelhi();
  const activeOffer =
    offers.find((o) => !o.expires_at || o.expires_at >= dateStr) || null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
          Instant Reservation
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-playfair)] text-4xl font-semibold text-white">
          Book Your Wellness Ritual
        </h1>
        <p className="mt-2 text-sm text-[#a69d8b]">
          Live availability • Zero double-booking • Instant WhatsApp &amp; Email confirmation
        </p>
      </div>

      <BookingWidget
        services={services}
        activeOffer={activeOffer}
        settings={settings}
        initialServiceSlug={sp.service}
      />
    </div>
  );
}
