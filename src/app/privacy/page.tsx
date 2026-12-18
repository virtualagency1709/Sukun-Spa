import type { Metadata } from "next";
import { getSettings } from "@/lib/db";

export const metadata: Metadata = { title: "Privacy Policy" };

export default async function PrivacyPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-sm leading-relaxed text-[#d6d0c4]">
      <h1 className="mb-6 font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white">
        Privacy Policy
      </h1>
      <p className="mb-4">
        {settings.spa_name} respects your privacy. Information collected during
        appointment booking (your name, phone number, optional email, and
        wellness preferences) is used solely to confirm your reservation, send
        appointment reminders, and provide personalized spa care.
      </p>
      <p className="mb-4">
        We never sell or rent guest contact details to third parties. WhatsApp
        and email notifications are sent only for booking confirmations,
        reminders, and post-visit feedback.
      </p>
      <p>
        For data deletion or privacy requests, contact us at {settings.email} or{" "}
        {settings.phone}.
      </p>
    </div>
  );
}
