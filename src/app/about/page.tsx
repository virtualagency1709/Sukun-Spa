import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Award, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the philosophy, certified therapists, and luxury hygiene standards at Sukun Spa Delhi.",
};

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="space-y-5">
          <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
            Our Philosophy
          </p>
          <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-semibold text-white">
            {settings.tagline}
          </h1>
          <p className="leading-relaxed text-[#d6d0c4]">
            Founded as a calm sanctuary in Delhi, {settings.spa_name} was built
            on a simple promise: authentic therapeutic bodywork in a spotless,
            unhurried, candlelit environment.
          </p>
          <p className="leading-relaxed text-[#a69d8b]">
            Every therapist on our team is certified in anatomy-aware massage
            techniques—from traditional Thai meridian stretching to targeted Deep
            Tissue myofascial release and soothing Aromatherapy.
          </p>
          <Link
            href="/book"
            className="inline-block rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] px-7 py-3 text-sm font-semibold text-[#0d0d0d]"
          >
            Reserve Your Session
          </Link>
        </div>

        <div className="relative h-80 overflow-hidden rounded-2xl border border-[#C9A227]/30 sm:h-[420px]">
          <Image
            src="/images/therapy-room.jpg"
            alt="About Sukun Spa"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>

      <div className="gold-divider my-16" />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Award,
            title: "Certified Experts",
            desc: "Experienced therapists trained in Eastern & Western modalities.",
          },
          {
            icon: ShieldCheck,
            title: "Immaculate Hygiene",
            desc: "Fresh linens, sanitized suites, and single-use spa essentials.",
          },
          {
            icon: Sparkles,
            title: "Pure Botanicals",
            desc: "Cold-pressed oils & therapeutic-grade essential oil blends.",
          },
          {
            icon: HeartHandshake,
            title: "Guest-First Care",
            desc: "Customized pressure, room temperature, and post-session tea.",
          },
        ].map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="luxury-card rounded-2xl p-6">
              <Icon className="mb-3 h-6 w-6 text-[#D4AF37]" />
              <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold text-white">
                {p.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#a69d8b]">
                {p.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
