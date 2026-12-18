"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import type { Booking, Offer, ServiceItem, SiteSettings } from "@/lib/types";
import type { TimeSlotOption } from "@/lib/slots";

function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default function BookingWidget({
  services,
  activeOffer,
  settings,
  initialServiceSlug,
}: {
  services: ServiceItem[];
  activeOffer: Offer | null;
  settings: SiteSettings;
  initialServiceSlug?: string;
}) {
  const defaultService =
    services.find((s) => s.slug === initialServiceSlug) || services[0];

  const [serviceId, setServiceId] = useState(defaultService?.id || "");
  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) || services[0],
    [services, serviceId]
  );

  const [durationMinutes, setDurationMinutes] = useState<number>(
    defaultService?.durations[1]?.minutes ||
      defaultService?.durations[0]?.minutes ||
      60
  );
  const [bookingDate, setBookingDate] = useState<string>(getTodayIST());
  const [slots, setSlots] = useState<TimeSlotOption[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [isHoliday, setIsHoliday] = useState(false);
  const [timeSlot, setTimeSlot] = useState<string>("");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [couponCode, setCouponCode] = useState(
    activeOffer?.auto_apply ? activeOffer.coupon_code : ""
  );
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  // Simple anti-bot math challenge
  const [mathA] = useState(() => Math.floor(Math.random() * 6) + 2);
  const [mathB] = useState(() => Math.floor(Math.random() * 6) + 2);
  const [captchaAnswer, setCaptchaAnswer] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<{
    booking: Booking;
    manageUrl: string;
  } | null>(null);

  useEffect(() => {
    if (!selectedService) return;
    const hasDuration = selectedService.durations.some(
      (d) => d.minutes === durationMinutes
    );
    if (!hasDuration && selectedService.durations[0]) {
      setDurationMinutes(selectedService.durations[0].minutes);
    }
  }, [selectedService, durationMinutes]);

  useEffect(() => {
    let active = true;
    async function loadSlots() {
      setSlotsLoading(true);
      setTimeSlot("");
      try {
        const res = await fetch(
          `/api/availability?date=${encodeURIComponent(
            bookingDate
          )}&duration=${durationMinutes}`
        );
        const data = await res.json();
        if (!active) return;
        setSlots(data.slots || []);
        setIsHoliday(Boolean(data.isHoliday));
      } catch {
        if (active) setSlots([]);
      } finally {
        if (active) setSlotsLoading(false);
      }
    }
    loadSlots();
    return () => {
      active = false;
    };
  }, [bookingDate, durationMinutes]);

  const currentPriceObj =
    selectedService?.durations.find((d) => d.minutes === durationMinutes) ||
    selectedService?.durations[0];
  const basePrice = currentPriceObj?.price || 0;

  const appliedOffer =
    activeOffer &&
    (!couponCode ||
      couponCode.trim().toUpperCase() === activeOffer.coupon_code.toUpperCase())
      ? activeOffer
      : null;

  const discountAmount = appliedOffer
    ? Math.round((basePrice * appliedOffer.discount_percent) / 100)
    : 0;
  const finalPrice = Math.max(0, basePrice - discountAmount);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!timeSlot) {
      setError("Please select an available time slot.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          service_id: selectedService.id,
          duration_minutes: durationMinutes,
          booking_date: bookingDate,
          time_slot: timeSlot,
          coupon_code: couponCode,
          notes,
          captcha_answer: Number(captchaAnswer),
          captcha_expected: mathA + mathB,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not complete booking.");
      } else {
        setConfirmed(data);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    const { booking, manageUrl } = confirmed;
    return (
      <div className="luxury-card mx-auto max-w-2xl rounded-2xl p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#C9A227]/15 text-[#D4AF37]">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A227]">
          Appointment Confirmed
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white">
          We Look Forward to Welcoming You
        </h2>
        <p className="mt-2 text-sm text-[#a69d8b]">
          A confirmation has been dispatched via WhatsApp
          {booking.customer_email ? " and Email" : ""}.
        </p>

        <div className="mt-6 rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] p-5 text-left text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="text-xs text-[#a69d8b]">Booking ID</span>
              <p className="font-[family-name:var(--font-cinzel)] text-base font-semibold text-[#D4AF37]">
                {booking.booking_code}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#a69d8b]">Treatment</span>
              <p className="font-medium text-white">
                {booking.service_name} ({booking.duration_minutes} min)
              </p>
            </div>
            <div>
              <span className="text-xs text-[#a69d8b]">Date &amp; Time</span>
              <p className="font-medium text-white">
                {booking.booking_date} at {booking.time_slot}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#a69d8b]">Payable at Spa</span>
              <p className="font-semibold text-[#D4AF37]">
                ₹{booking.final_price.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={manageUrl}
            className="rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#0d0d0d]"
          >
            Reschedule or Cancel Booking
          </Link>
          <button
            type="button"
            onClick={() => {
              setConfirmed(null);
              setTimeSlot("");
            }}
            className="rounded-full border border-[#C9A227]/40 px-6 py-3 text-sm font-medium text-[#f5f0e6] hover:border-[#D4AF37]"
          >
            Book Another Session
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="luxury-card rounded-2xl p-6 sm:p-8"
    >
      {activeOffer && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C9A227]/40 bg-[#C9A227]/10 px-4 py-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-[#f5f0e6]">
            <Tag className="h-4 w-4 text-[#D4AF37]" />
            <span>
              <strong>{activeOffer.title}</strong> — {activeOffer.discount_percent}% OFF
            </span>
          </div>
          <span className="rounded-full bg-[#C9A227] px-3 py-0.5 font-mono text-xs font-semibold text-[#0d0d0d]">
            {activeOffer.coupon_code}
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Service, Duration, Date, Slots */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#C9A227]">
              1. Choose Treatment
            </label>
            <select
              value={selectedService?.id || ""}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-[#f5f0e6] focus:border-[#D4AF37] focus:outline-none"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#C9A227]">
              2. Select Duration
            </label>
            <div className="grid grid-cols-3 gap-3">
              {selectedService?.durations.map((d) => {
                const active = d.minutes === durationMinutes;
                return (
                  <button
                    key={d.minutes}
                    type="button"
                    onClick={() => setDurationMinutes(d.minutes)}
                    className={`rounded-xl border p-3 text-center transition ${
                      active
                        ? "border-[#D4AF37] bg-[#C9A227]/15 text-white"
                        : "border-[#C9A227]/20 bg-[#0d0d0d] text-[#a69d8b] hover:border-[#C9A227]/50"
                    }`}
                  >
                    <div className="text-xs">{d.minutes} Min</div>
                    <div className="mt-0.5 font-semibold text-[#D4AF37]">
                      ₹{d.price.toLocaleString("en-IN")}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C9A227]">
              <Calendar className="h-3.5 w-3.5" /> 3. Select Date ({settings.timings_label})
            </label>
            <input
              type="date"
              min={getTodayIST()}
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              required
              className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-[#f5f0e6] focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C9A227]">
              <Clock className="h-3.5 w-3.5" /> 4. Available Time Slots (Real-Time)
            </label>
            {slotsLoading ? (
              <div className="flex items-center gap-2 py-4 text-sm text-[#a69d8b]">
                <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" />
                Checking live therapist availability...
              </div>
            ) : isHoliday ? (
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
                The spa is closed on this holiday. Please select another date.
              </p>
            ) : slots.filter((s) => s.available).length === 0 ? (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
                No slots remaining for this date. Please choose another day.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots
                  .filter((s) => s.available)
                  .map((s) => {
                    const selected = timeSlot === s.time;
                    return (
                      <button
                        key={s.time}
                        type="button"
                        onClick={() => setTimeSlot(s.time)}
                        className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                          selected
                            ? "border-[#D4AF37] bg-[#D4AF37] text-[#0d0d0d]"
                            : "border-[#C9A227]/25 bg-[#0d0d0d] text-[#f5f0e6] hover:border-[#C9A227]"
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Guest Details & Summary */}
        <div className="space-y-4 lg:col-span-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#C9A227]">
            5. Your Details
          </label>

          {/* Honeypot */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
          />

          <input
            type="text"
            required
            placeholder="Full Name *"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-[#f5f0e6] placeholder:text-[#a69d8b]/60 focus:border-[#D4AF37] focus:outline-none"
          />

          <input
            type="tel"
            required
            placeholder="Phone / WhatsApp (+91 98XXXXXXXX) *"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-[#f5f0e6] placeholder:text-[#a69d8b]/60 focus:border-[#D4AF37] focus:outline-none"
          />

          <input
            type="email"
            placeholder="Email (optional, for calendar & receipt)"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-[#f5f0e6] placeholder:text-[#a69d8b]/60 focus:border-[#D4AF37] focus:outline-none"
          />

          <input
            type="text"
            placeholder="Coupon Code (optional)"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 font-mono text-sm text-[#f5f0e6] placeholder:font-sans placeholder:text-[#a69d8b]/60 focus:border-[#D4AF37] focus:outline-none"
          />

          <textarea
            rows={2}
            placeholder="Preferences or pressure notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-2.5 text-sm text-[#f5f0e6] placeholder:text-[#a69d8b]/60 focus:border-[#D4AF37] focus:outline-none"
          />

          <div className="flex items-center gap-3 rounded-xl border border-[#C9A227]/20 bg-[#0d0d0d] px-4 py-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#C9A227]" />
            <span className="text-xs text-[#a69d8b]">
              Security check: What is {mathA} + {mathB}?
            </span>
            <input
              type="number"
              required
              value={captchaAnswer}
              onChange={(e) => setCaptchaAnswer(e.target.value)}
              className="ml-auto w-16 rounded-lg border border-[#C9A227]/30 bg-[#141414] px-2 py-1 text-center text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] p-4 text-sm">
            <div className="flex justify-between text-[#a69d8b]">
              <span>Treatment</span>
              <span>₹{basePrice.toLocaleString("en-IN")}</span>
            </div>
            {discountAmount > 0 && (
              <div className="mt-1 flex justify-between text-emerald-400">
                <span>Offer ({appliedOffer?.coupon_code})</span>
                <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="gold-divider my-2.5" />
            <div className="flex justify-between font-semibold text-white">
              <span>Total Payable</span>
              <span className="text-[#D4AF37]">
                ₹{finalPrice.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] py-3.5 text-sm font-semibold uppercase tracking-wider text-[#0d0d0d] shadow-lg shadow-[#C9A227]/20 transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Confirming...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Confirm Appointment
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
