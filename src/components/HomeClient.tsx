"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Award,
  CheckCircle,
  ChevronDown,
  Droplet,
  HeartHandshake,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
} from "lucide-react";
import type { Offer, Review, ServiceItem, SiteSettings } from "@/lib/types";
import { ALL_SPA_OFFERINGS } from "@/lib/seed-data";
import { ServiceIcon } from "./ServiceIcon";
import ServiceDetailModal from "./ServiceDetailModal";

const SPECIALTIES = [
  {
    icon: Award,
    title: "Professional Therapists",
    desc: "Certified wellness practitioners trained in traditional and therapeutic bodywork.",
  },
  {
    icon: ShieldCheck,
    title: "Hygienic Environment",
    desc: "Hospital-grade sanitization, fresh linens, and private suites for every guest.",
  },
  {
    icon: Droplet,
    title: "Premium Quality Oils",
    desc: "Cold-pressed botanical carrier oils and pure therapeutic-grade essential blends.",
  },
  {
    icon: Sparkles,
    title: "Relaxing Ambience",
    desc: "Candlelit rooms, acoustic serenity, and aromatic warmth designed for deep calm.",
  },
  {
    icon: HeartHandshake,
    title: "100% Satisfaction",
    desc: "Personalized pressure, temperature, and music tailored to your comfort.",
  },
];

const FAQS = [
  {
    q: "Do I need to book in advance or can I walk in?",
    a: "Walk-ins are always welcome! However, booking online guarantees your preferred time slot and therapist without waiting.",
  },
  {
    q: "How do I reschedule or cancel my appointment?",
    a: "Your confirmation WhatsApp and email include a private 1-click link to reschedule or cancel anytime. Cancelled slots open immediately.",
  },
  {
    q: "Are your massage oils natural and safe for sensitive skin?",
    a: "Yes. We use 100% pure, cold-pressed botanical and essential oils. Let your therapist know of any allergies in the booking notes.",
  },
  {
    q: "How does the special offer coupon work?",
    a: "Active offers are automatically applied when you book online—no manual code hunting required.",
  },
];

export default function HomeClient({
  settings,
  services,
  activeOffer,
  reviews,
}: {
  settings: SiteSettings;
  services: ServiceItem[];
  activeOffer: Offer | null;
  reviews: Review[];
}) {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [reviewForm, setReviewForm] = useState({
    customer_name: "",
    service_name: services[0]?.name || "Body Massage",
    rating: 5,
    comment: "",
  });
  const [reviewStatus, setReviewStatus] = useState("");

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setReviewStatus("Submitting...");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewForm),
      });
      const data = await res.json();
      if (res.ok) {
        setReviewStatus(
          data.message || "Thank you! Your review is pending approval."
        );
        setReviewForm({
          customer_name: "",
          service_name: services[0]?.name || "Body Massage",
          rating: 5,
          comment: "",
        });
      } else {
        setReviewStatus(data.error || "Could not submit review.");
      }
    } catch {
      setReviewStatus("Network error.");
    }
  }

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[88vh] items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-spa.jpg"
            alt={`${settings.spa_name} Luxury Suite`}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d0d0d]/75 via-[#0d0d0d]/60 to-[#0d0d0d]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 mx-auto max-w-4xl px-4 py-20 text-center"
        >
          <div className="mx-auto mb-6 flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl bg-black p-1 ring-2 ring-[#C9A227] shadow-2xl shadow-[#C9A227]/30">
            <Image
              src="/images/logo.jpg"
              alt={settings.spa_name}
              width={108}
              height={108}
              className="object-contain"
              priority
            />
          </div>

          <p className="mb-3 font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.35em] text-[#D4AF37]">
            {settings.spa_name} • 4.9★ (225 Reviews)
          </p>

          <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-semibold leading-tight text-white sm:text-6xl">
            {settings.tagline}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base text-[#d6d0c4] sm:text-lg">
            {settings.sub_tagline}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/book"
              className="w-full rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] px-8 py-4 text-sm font-semibold uppercase tracking-wider text-[#0d0d0d] shadow-xl shadow-[#C9A227]/25 transition hover:scale-[1.02] sm:w-auto"
            >
              Book Appointment
            </Link>
            <a
              href={`tel:${settings.phone_tel}`}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#C9A227]/70 bg-[#0d0d0d]/70 px-8 py-4 text-sm font-semibold uppercase tracking-wider text-[#f5f0e6] backdrop-blur-sm transition hover:border-[#D4AF37] hover:text-[#D4AF37] sm:w-auto"
            >
              <Phone className="h-4 w-4 text-[#D4AF37]" />
              Call Now
            </a>
          </div>

          <p className="mt-6 text-xs tracking-wider text-[#a69d8b]">
            Open Daily: {settings.timings_label} • Instant WhatsApp Confirmation
          </p>
        </motion.div>
      </section>

      <div className="gold-divider" />

      {/* 2. ABOUT PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative h-80 overflow-hidden rounded-2xl border border-[#C9A227]/30 sm:h-[420px]"
          >
            <Image
              src="/images/ambience-lounge.jpg"
              alt="Tranquil Spa Lounge"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-5"
          >
            <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
              Our Sanctuary
            </p>
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white sm:text-4xl">
              An Oasis of Quiet Luxury in the Heart of Delhi
            </h2>
            <p className="leading-relaxed text-[#a69d8b]">
              Step away from city noise into warm candlelight, bespoke essential
              oil aromas, and unhurried restorative care. Whether you seek deep
              muscular relief or tranquil mental stillness, every ritual at{" "}
              {settings.spa_name} is crafted around your wellbeing.
            </p>
            <div className="flex flex-wrap gap-6 pt-2 text-sm">
              <div>
                <span className="block font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#D4AF37]">
                  8+
                </span>
                <span className="text-xs text-[#a69d8b]">Signature Therapies</span>
              </div>
              <div>
                <span className="block font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#D4AF37]">
                  100%
                </span>
                <span className="text-xs text-[#a69d8b]">Pure Botanical Oils</span>
              </div>
              <div>
                <span className="block font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#D4AF37]">
                  24 Hrs
                </span>
                <span className="text-xs text-[#a69d8b]">Open All Days</span>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-block text-sm font-medium text-[#D4AF37] underline underline-offset-4 hover:text-[#e6cc7a]"
              >
                Discover Our Story →
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* 3. ALL 8 SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
            Curated Rituals
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white sm:text-4xl">
            Signature Spa &amp; Massage Therapies
          </h2>
          <p className="mt-3 text-sm text-[#a69d8b]">
            Available in 30, 60, and 90-minute sessions. Tap any treatment for
            full benefits and instant booking.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, idx) => {
            const minPrice = Math.min(...service.durations.map((d) => d.price));
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="luxury-card group flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C9A227]/30 bg-[#C9A227]/10">
                      <ServiceIcon name={service.icon} />
                    </div>
                    <span className="text-xs font-medium text-[#D4AF37]">
                      From ₹{minPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <h3 className="font-[family-name:var(--font-playfair)] text-xl font-semibold text-white group-hover:text-[#D4AF37]">
                    {service.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#a69d8b]">
                    {service.short_description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#C9A227]/15 pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedService(service)}
                    className="font-medium text-[#f5f0e6] hover:text-[#D4AF37]"
                  >
                    View Details
                  </button>
                  <Link
                    href={`/book?service=${service.slug}`}
                    className="font-semibold text-[#D4AF37] hover:underline"
                  >
                    Book →
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Full 30+ Services & Amenities Directory */}
        <div className="luxury-card mt-12 rounded-2xl p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-[family-name:var(--font-playfair)] text-xl font-semibold text-white">
                All Wellness Treatments &amp; Amenities
              </h3>
              <p className="text-xs text-[#a69d8b]">
                Everything available at our Paharganj Wellness Centre — tap any to book
              </p>
            </div>
            <Link
              href="/services"
              className="text-xs font-semibold text-[#D4AF37] hover:underline"
            >
              Explore Full Menu →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_SPA_OFFERINGS.map((item) => (
              <Link
                key={item}
                href={`/book`}
                className="rounded-full border border-[#C9A227]/30 bg-[#0d0d0d] px-3.5 py-1.5 text-xs text-[#f5f0e6] transition hover:border-[#D4AF37] hover:bg-[#C9A227]/15 hover:text-[#D4AF37]"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* 4. SPECIAL OFFER BANNER */}
      {activeOffer && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[#C9A227]/50 bg-gradient-to-r from-[#1c170e] via-[#141414] to-[#1c170e] p-8 sm:p-12">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A227]/40 bg-[#C9A227]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                  <Tag className="h-3.5 w-3.5" /> Limited Privilege Offer
                </span>
                <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white sm:text-4xl">
                  {activeOffer.title}
                </h2>
                <p className="max-w-xl text-sm text-[#d6d0c4]">
                  {activeOffer.subtitle}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#a69d8b]">
                  <span>
                    Code:{" "}
                    <strong className="rounded bg-[#C9A227]/20 px-2 py-0.5 font-mono text-[#D4AF37]">
                      {activeOffer.coupon_code}
                    </strong>
                  </span>
                  {activeOffer.expires_at && (
                    <span>Valid until {activeOffer.expires_at}</span>
                  )}
                </div>
              </div>
              <Link
                href="/book"
                className="shrink-0 rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] px-8 py-4 text-sm font-semibold uppercase tracking-wider text-[#0d0d0d] shadow-lg shadow-[#C9A227]/25 transition hover:brightness-110"
              >
                Claim {activeOffer.discount_percent}% Off Now
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 5. OUR SPECIALTIES */}
      <section className="bg-[#11100d] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
              The {settings.spa_name} Promise
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white sm:text-4xl">
              Our Specialties
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {SPECIALTIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="luxury-card rounded-2xl p-6 text-center"
                >
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#C9A227]/40 bg-[#C9A227]/10 text-[#D4AF37]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-[family-name:var(--font-playfair)] text-base font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#a69d8b]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* 6. GALLERY PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
              Visual Tour
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white">
              Inside Our Sanctuary
            </h2>
          </div>
          <Link
            href="/gallery"
            className="text-sm font-medium text-[#D4AF37] hover:underline"
          >
            View Full Gallery →
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { src: "/images/hero-spa.jpg", alt: "Candlelit Spa Suite" },
            { src: "/images/massage-oil.jpg", alt: "Essential Oils & Hot Stones" },
            { src: "/images/ambience-lounge.jpg", alt: "Relaxation Lounge" },
            { src: "/images/therapy-room.jpg", alt: "Private Therapy Room" },
          ].map((img) => (
            <div
              key={img.src}
              className="group relative h-64 overflow-hidden rounded-2xl border border-[#C9A227]/25"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 100vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </section>

      <div className="gold-divider" />

      {/* 7. TESTIMONIALS & REVIEW FORM */}
      <section
        id="reviews"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-[family-name:var(--font-cinzel)] text-xs font-semibold uppercase tracking-[0.28em] text-[#C9A227]">
            Guest Reflections
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white sm:text-4xl">
            Loved by Guests Across Delhi
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {reviews.slice(0, 6).map((r) => (
            <div
              key={r.id}
              className="luxury-card flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="mb-3 flex gap-1 text-[#D4AF37]">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#d6d0c4]">
                  &ldquo;{r.comment}&rdquo;
                </p>
              </div>
              <div className="mt-4 border-t border-[#C9A227]/15 pt-3 text-xs">
                <span className="font-semibold text-white">
                  {r.customer_name}
                </span>
                <span className="mx-2 text-[#C9A227]">•</span>
                <span className="text-[#a69d8b]">{r.service_name}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Guest Review Submission */}
        <form
          onSubmit={submitReview}
          className="luxury-card mx-auto mt-12 max-w-2xl rounded-2xl p-6"
        >
          <h3 className="font-[family-name:var(--font-playfair)] text-xl font-semibold text-white">
            Share Your Experience
          </h3>
          <p className="mt-1 text-xs text-[#a69d8b]">
            Reviews are published after quick verification by our team.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={reviewForm.customer_name}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, customer_name: e.target.value })
              }
              className="rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
            <select
              value={reviewForm.service_name}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, service_name: e.target.value })
              }
              className="rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            >
              {services.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={reviewForm.rating}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, rating: Number(e.target.value) })
              }
              className="rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Stars
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            required
            placeholder="Tell us about your session..."
            value={reviewForm.comment}
            onChange={(e) =>
              setReviewForm({ ...reviewForm, comment: e.target.value })
            }
            className="mt-3 w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-[#D4AF37]">{reviewStatus}</span>
            <button
              type="submit"
              className="rounded-full bg-[#C9A227] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0d0d0d] hover:brightness-110"
            >
              Submit Review
            </button>
          </div>
        </form>
      </section>

      <div className="gold-divider" />

      {/* 8. FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="text-center font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white">
          Frequently Asked Questions
        </h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="luxury-card rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-white"
                >
                  {item.q}
                  <ChevronDown
                    className={`h-4 w-4 text-[#D4AF37] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="border-t border-[#C9A227]/15 px-5 py-3.5 text-xs leading-relaxed text-[#a69d8b]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="border-t border-[#C9A227]/20 bg-[#12100c] py-16 text-center">
        <div className="mx-auto max-w-2xl px-4">
          <CheckCircle className="mx-auto mb-3 h-8 w-8 text-[#D4AF37]" />
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white">
            Ready to Unwind?
          </h2>
          <p className="mt-2 text-sm text-[#a69d8b]">
            Reserve your private suite online in under 30 seconds or call us
            directly at {settings.phone}.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/book"
              className="rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#0d0d0d]"
            >
              Book Appointment
            </Link>
            <a
              href={`tel:${settings.phone_tel}`}
              className="rounded-full border border-[#C9A227]/60 px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#f5f0e6]"
            >
              Call {settings.phone}
            </a>
          </div>
        </div>
      </section>

      <ServiceDetailModal
        service={selectedService}
        settings={settings}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
