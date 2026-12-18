import type { Metadata } from "next";
import { getSettings } from "@/lib/db";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-sm leading-relaxed text-[#d6d0c4]">
      <h1 className="mb-6 font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white">
        Terms &amp; Conditions
      </h1>
      <ul className="list-disc space-y-3 pl-5">
        <li>
          Please arrive 10 minutes prior to your scheduled session at{" "}
          {settings.spa_name}.
        </li>
        <li>
          You may reschedule or cancel anytime via your private booking link so
          another guest may use the slot.
        </li>
        <li>
          All treatments are strictly therapeutic and wellness-focused. Guests
          with medical conditions should inform their therapist beforehand.
        </li>
        <li>
          Promotional offers and coupon codes are subject to validity dates and
          cannot be combined with other discounts.
        </li>
      </ul>
    </div>
  );
}
