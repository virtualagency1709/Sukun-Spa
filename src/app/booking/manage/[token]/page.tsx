"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Calendar, CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import type { Booking, SiteSettings } from "@/lib/types";
import type { TimeSlotOption } from "@/lib/slots";

export default function ManageBookingPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token || "";

  const [booking, setBooking] = useState<Booking | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [newDate, setNewDate] = useState("");
  const [slots, setSlots] = useState<TimeSlotOption[]>([]);
  const [newSlot, setNewSlot] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/bookings/manage/${token}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Booking not found");
        } else {
          setBooking(data.booking);
          setSettings(data.settings);
          setNewDate(data.booking.booking_date);
        }
      } catch {
        setError("Failed to load booking.");
      } finally {
        setLoading(false);
      }
    }
    if (token) load();
  }, [token]);

  useEffect(() => {
    if (!newDate || !booking) return;
    fetch(
      `/api/availability?date=${encodeURIComponent(newDate)}&duration=${
        booking.duration_minutes
      }`
    )
      .then((r) => r.json())
      .then((d) => setSlots(d.slots || []))
      .catch(() => setSlots([]));
  }, [newDate, booking]);

  async function handleReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!newSlot) return;
    setSaving(true);
    setFeedback("");
    const res = await fetch(`/api/bookings/manage/${token}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reschedule",
        booking_date: newDate,
        time_slot: newSlot,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setBooking(data.booking);
      setFeedback("Appointment rescheduled successfully! Confirmation sent.");
    } else {
      setFeedback(data.error || "Could not reschedule.");
    }
  }

  async function handleCancel() {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    setSaving(true);
    const res = await fetch(`/api/bookings/manage/${token}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setBooking(data.booking);
      setFeedback("Your booking has been cancelled and the slot is now freed.");
    } else {
      setFeedback(data.error || "Could not cancel.");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF37]" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <XCircle className="mx-auto mb-3 h-10 w-10 text-red-400" />
        <h1 className="font-[family-name:var(--font-playfair)] text-2xl text-white">
          {error || "Booking Not Found"}
        </h1>
        <Link
          href="/book"
          className="mt-6 inline-block rounded-full bg-[#C9A227] px-6 py-2.5 text-sm font-semibold text-[#0d0d0d]"
        >
          Book New Appointment
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="luxury-card rounded-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#C9A227]/20 pb-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#C9A227]">
              {settings?.spa_name || "Sukun Spa"} • Manage Booking
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-cinzel)] text-2xl font-semibold text-white">
              {booking.booking_code}
            </h1>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
              booking.status === "cancelled"
                ? "bg-red-500/20 text-red-300"
                : "bg-emerald-500/20 text-emerald-300"
            }`}
          >
            {booking.status}
          </span>
        </div>

        <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs text-[#a69d8b]">Guest</span>
            <p className="text-white">{booking.customer_name}</p>
          </div>
          <div>
            <span className="text-xs text-[#a69d8b]">Treatment</span>
            <p className="text-white">
              {booking.service_name} ({booking.duration_minutes} min)
            </p>
          </div>
          <div>
            <span className="text-xs text-[#a69d8b]">Scheduled Date</span>
            <p className="text-[#D4AF37]">{booking.booking_date}</p>
          </div>
          <div>
            <span className="text-xs text-[#a69d8b]">Scheduled Time</span>
            <p className="text-[#D4AF37]">{booking.time_slot}</p>
          </div>
        </div>

        {feedback && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#C9A227]/40 bg-[#C9A227]/10 p-3 text-xs text-[#f5f0e6]">
            <CheckCircle2 className="h-4 w-4 text-[#D4AF37]" />
            {feedback}
          </div>
        )}

        {booking.status !== "cancelled" && booking.status !== "completed" && (
          <>
            <form onSubmit={handleReschedule} className="mt-7 space-y-4 border-t border-[#C9A227]/20 pt-6">
              <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold text-white">
                Reschedule Appointment
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs text-[#a69d8b]">
                    <Calendar className="h-3.5 w-3.5 text-[#C9A227]" /> New Date
                  </label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs text-[#a69d8b]">
                    <Clock className="h-3.5 w-3.5 text-[#C9A227]" /> Available Slot
                  </label>
                  <select
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2.5 text-sm text-white"
                  >
                    <option value="">Select time...</option>
                    {slots
                      .filter((s) => s.available)
                      .map((s) => (
                        <option key={s.time} value={s.time}>
                          {s.label}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0d0d0d]"
                >
                  Save New Time
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleCancel}
                  className="rounded-full border border-red-500/40 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-red-300 hover:bg-red-500/10"
                >
                  Cancel Appointment
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
