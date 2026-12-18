"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Calendar,
  Check,
  Download,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Settings as SettingsIcon,
  Star,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import type {
  Booking,
  ContactMessage,
  Offer,
  Review,
  ServiceItem,
  SiteSettings,
  Therapist,
} from "@/lib/types";

interface OverviewData {
  bookings: Booking[];
  services: ServiceItem[];
  offers: Offer[];
  therapists: Therapist[];
  reviews: Review[];
  settings: SiteSettings;
  messages: ContactMessage[];
  analytics: {
    totalBookings: number;
    confirmedBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    todayBookings: number;
    totalRevenue: number;
    pendingReviews: number;
    serviceBreakdown: { name: string; count: number; revenue: number }[];
  };
}

type TabKey =
  | "overview"
  | "bookings"
  | "services"
  | "offers"
  | "therapists"
  | "reviews"
  | "settings";

export default function AdminDashboardPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [email, setEmail] = useState("admin@sukunspa.in");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState<TabKey>("overview");
  const [bookingView, setBookingView] = useState<"list" | "calendar">("list");
  const [data, setData] = useState<OverviewData | null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    if (res.ok) {
      setAuthed(true);
      setData(await res.json());
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const d = await res.json();
    if (!res.ok) {
      setLoginError(d.error || "Invalid credentials");
    } else {
      setAuthed(true);
      loadOverview();
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
    setData(null);
  }

  async function updateBookingStatus(id: string, status: Booking["status"]) {
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Booking marked as ${status}`);
      loadOverview();
    }
  }

  async function saveService(service: ServiceItem) {
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(service),
    });
    if (res.ok) {
      showToast(`Saved ${service.name}`);
      loadOverview();
    }
  }

  async function saveOffer(offer: Offer) {
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(offer),
    });
    if (res.ok) {
      showToast(`Saved offer ${offer.coupon_code}`);
      loadOverview();
    }
  }

  async function saveTherapist(therapist: Therapist) {
    const res = await fetch("/api/admin/therapists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(therapist),
    });
    if (res.ok) {
      showToast(`Updated ${therapist.name}`);
      loadOverview();
    }
  }

  async function saveSettings(settings: SiteSettings) {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      showToast("Site settings & working hours updated");
      loadOverview();
    }
  }

  async function toggleReview(id: string, is_approved: boolean) {
    await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_approved }),
    });
    showToast(is_approved ? "Review approved" : "Review hidden");
    loadOverview();
  }

  async function removeReview(id: string) {
    await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" });
    showToast("Review deleted");
    loadOverview();
  }

  async function runRemindersNow() {
    const res = await fetch("/api/cron/reminders");
    const d = await res.json();
    showToast(
      `Reminders checked: ${d.sent24h} (24h), ${d.sent2h} (2h), ${d.sentReviews} review requests`
    );
  }

  if (authed === null) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF37]" />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <form
          onSubmit={handleLogin}
          className="luxury-card space-y-4 rounded-2xl p-8"
        >
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Lock className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-widest">
              Owner Portal
            </span>
          </div>
          <h1 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold text-white">
            Admin Sign In
          </h1>
          <input
            type="email"
            required
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-white"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-white"
          />
          {loginError && <p className="text-xs text-red-300">{loginError}</p>}
          <button
            type="submit"
            className="w-full rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] py-3 text-sm font-semibold text-[#0d0d0d]"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  if (!data) return null;

  const maxRev = Math.max(
    1,
    ...data.analytics.serviceBreakdown.map((s) => s.revenue)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {toast && (
        <div className="fixed top-20 right-6 z-50 rounded-xl border border-[#C9A227] bg-[#141414] px-4 py-3 text-xs font-medium text-[#D4AF37] shadow-2xl">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A227]/20 pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#C9A227]">
            {data.settings.spa_name} Control Center
          </p>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-white">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={runRemindersNow}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A227]/40 px-4 py-2 text-xs text-[#f5f0e6] hover:border-[#D4AF37]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#D4AF37]" /> Run Reminders
          </button>
          <a
            href="/api/admin/bookings/export"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A227]/40 px-4 py-2 text-xs text-[#f5f0e6] hover:border-[#D4AF37]"
          >
            <Download className="h-3.5 w-3.5 text-[#D4AF37]" /> Export CSV
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 px-4 py-2 text-xs text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["overview", "Analytics", BarChart3],
            ["bookings", "Bookings", Calendar],
            ["services", "Services & Prices", SettingsIcon],
            ["offers", "Offers & Coupons", Tag],
            ["therapists", "Therapists", Users],
            ["reviews", "Reviews", Star],
            ["settings", "Hours & Site", SettingsIcon],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
              tab === key
                ? "bg-[#D4AF37] text-[#0d0d0d]"
                : "border border-[#C9A227]/25 bg-[#141414] text-[#d6d0c4] hover:border-[#C9A227]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="mt-8 space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Total Revenue", `₹${data.analytics.totalRevenue.toLocaleString("en-IN")}`],
              ["Total Bookings", String(data.analytics.totalBookings)],
              ["Today's Sessions", String(data.analytics.todayBookings)],
              ["Pending Reviews", String(data.analytics.pendingReviews)],
            ].map(([label, val]) => (
              <div key={label} className="luxury-card rounded-2xl p-5">
                <span className="text-xs text-[#a69d8b]">{label}</span>
                <p className="mt-1 font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#D4AF37]">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <div className="luxury-card rounded-2xl p-6">
            <h2 className="mb-4 font-[family-name:var(--font-playfair)] text-xl text-white">
              Revenue by Treatment
            </h2>
            {data.analytics.serviceBreakdown.length === 0 ? (
              <p className="text-xs text-[#a69d8b]">
                No bookings yet. Revenue chart will populate as bookings arrive.
              </p>
            ) : (
              <div className="space-y-3">
                {data.analytics.serviceBreakdown.map((item) => (
                  <div key={item.name}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-white">
                        {item.name} ({item.count})
                      </span>
                      <span className="text-[#D4AF37]">
                        ₹{item.revenue.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0d0d0d]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37]"
                        style={{ width: `${(item.revenue / maxRev) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: BOOKINGS */}
      {tab === "bookings" && (
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-playfair)] text-xl text-white">
              All Appointments ({data.bookings.length})
            </h2>
            <div className="flex gap-2 text-xs">
              <button
                type="button"
                onClick={() => setBookingView("list")}
                className={`rounded-lg px-3 py-1.5 ${
                  bookingView === "list"
                    ? "bg-[#C9A227] text-[#0d0d0d]"
                    : "border border-[#C9A227]/30 text-[#d6d0c4]"
                }`}
              >
                List View
              </button>
              <button
                type="button"
                onClick={() => setBookingView("calendar")}
                className={`rounded-lg px-3 py-1.5 ${
                  bookingView === "calendar"
                    ? "bg-[#C9A227] text-[#0d0d0d]"
                    : "border border-[#C9A227]/30 text-[#d6d0c4]"
                }`}
              >
                Grouped by Date
              </button>
            </div>
          </div>

          {data.bookings.length === 0 ? (
            <div className="luxury-card rounded-2xl p-8 text-center text-sm text-[#a69d8b]">
              No bookings yet.
            </div>
          ) : bookingView === "list" ? (
            <div className="space-y-3">
              {data.bookings.map((b) => (
                <div
                  key={b.id}
                  className="luxury-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-4 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#D4AF37]">
                      {b.booking_code} • {b.customer_name} ({b.customer_phone})
                    </p>
                    <p className="mt-1 text-white">
                      {b.service_name} ({b.duration_minutes}m) —{" "}
                      {b.booking_date} at {b.time_slot}
                    </p>
                    <p className="mt-0.5 text-[#a69d8b]">
                      ₹{b.final_price.toLocaleString("en-IN")} • Status:{" "}
                      <strong className="uppercase text-white">{b.status}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, "confirmed")}
                      className="rounded-lg border border-emerald-500/40 px-3 py-1.5 text-emerald-300"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, "completed")}
                      className="rounded-lg border border-[#C9A227]/40 px-3 py-1.5 text-[#D4AF37]"
                    >
                      Complete
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, "cancelled")}
                      className="rounded-lg border border-red-500/40 px-3 py-1.5 text-red-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {Object.entries(
                data.bookings.reduce<Record<string, Booking[]>>((acc, b) => {
                  acc[b.booking_date] = acc[b.booking_date] || [];
                  acc[b.booking_date].push(b);
                  return acc;
                }, {})
              ).map(([date, list]) => (
                <div key={date} className="luxury-card rounded-2xl p-5">
                  <h3 className="mb-3 font-[family-name:var(--font-cinzel)] text-sm font-semibold text-[#D4AF37]">
                    {date} ({list.length})
                  </h3>
                  <ul className="space-y-2 text-xs">
                    {list.map((b) => (
                      <li
                        key={b.id}
                        className="flex justify-between rounded-lg bg-[#0d0d0d] px-3 py-2"
                      >
                        <span>
                          {b.time_slot} — {b.customer_name} ({b.service_name})
                        </span>
                        <span className="uppercase text-[#C9A227]">{b.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: SERVICES */}
      {tab === "services" && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {data.services.map((s) => (
            <ServiceEditorCard key={s.id} service={s} onSave={saveService} />
          ))}
        </div>
      )}

      {/* TAB: OFFERS */}
      {tab === "offers" && (
        <div className="mt-8 space-y-5">
          {data.offers.map((o) => (
            <OfferEditorCard key={o.id} offer={o} onSave={saveOffer} />
          ))}
        </div>
      )}

      {/* TAB: THERAPISTS */}
      {tab === "therapists" && (
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {data.therapists.map((t) => (
            <div key={t.id} className="luxury-card rounded-2xl p-5 space-y-3">
              <h3 className="font-semibold text-white">{t.name}</h3>
              <p className="text-xs text-[#a69d8b]">{t.specialty}</p>
              <button
                type="button"
                onClick={() =>
                  saveTherapist({ ...t, is_available: !t.is_available })
                }
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                  t.is_available
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-red-500/20 text-red-300"
                }`}
              >
                {t.is_available ? "Available" : "Unavailable"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB: REVIEWS */}
      {tab === "reviews" && (
        <div className="mt-8 space-y-3">
          {data.reviews.map((r) => (
            <div
              key={r.id}
              className="luxury-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-4 text-xs"
            >
              <div className="max-w-2xl">
                <p className="font-semibold text-white">
                  {r.customer_name} • {r.service_name} ({r.rating}★)
                </p>
                <p className="mt-1 text-[#d6d0c4]">{r.comment}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleReview(r.id, !r.is_approved)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 ${
                    r.is_approved
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-[#C9A227] text-[#0d0d0d]"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {r.is_approved ? "Approved" : "Approve"}
                </button>
                <button
                  type="button"
                  onClick={() => removeReview(r.id)}
                  className="rounded-lg border border-red-500/40 p-1.5 text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: SETTINGS */}
      {tab === "settings" && (
        <SettingsEditorCard settings={data.settings} onSave={saveSettings} />
      )}
    </div>
  );
}

function ServiceEditorCard({
  service,
  onSave,
}: {
  service: ServiceItem;
  onSave: (s: ServiceItem) => void;
}) {
  const [draft, setDraft] = useState(service);

  return (
    <div className="luxury-card space-y-3 rounded-2xl p-5 text-xs">
      <div className="flex items-center justify-between">
        <input
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          className="bg-transparent font-[family-name:var(--font-playfair)] text-lg font-semibold text-white focus:outline-none"
        />
        <label className="flex items-center gap-1.5 text-[#a69d8b]">
          <input
            type="checkbox"
            checked={draft.is_active}
            onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })}
          />
          Active
        </label>
      </div>
      <textarea
        rows={2}
        value={draft.short_description}
        onChange={(e) =>
          setDraft({ ...draft, short_description: e.target.value })
        }
        className="w-full rounded-lg border border-[#C9A227]/25 bg-[#0d0d0d] p-2 text-xs text-[#d6d0c4]"
      />
      <div className="grid grid-cols-3 gap-2">
        {draft.durations.map((d, idx) => (
          <div key={d.minutes} className="rounded-lg bg-[#0d0d0d] p-2">
            <span className="text-[10px] text-[#a69d8b]">{d.minutes} min (₹)</span>
            <input
              type="number"
              value={d.price}
              onChange={(e) => {
                const next = [...draft.durations];
                next[idx] = { ...d, price: Number(e.target.value) };
                setDraft({ ...draft, durations: next });
              }}
              className="mt-1 w-full bg-transparent text-sm font-semibold text-[#D4AF37] focus:outline-none"
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onSave(draft)}
        className="rounded-full bg-[#C9A227] px-4 py-1.5 text-xs font-semibold text-[#0d0d0d]"
      >
        Save Service
      </button>
    </div>
  );
}

function OfferEditorCard({
  offer,
  onSave,
}: {
  offer: Offer;
  onSave: (o: Offer) => void;
}) {
  const [draft, setDraft] = useState(offer);
  return (
    <div className="luxury-card grid gap-3 rounded-2xl p-6 text-xs sm:grid-cols-2">
      <input
        value={draft.title}
        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        placeholder="Offer Title"
        className="rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2 text-white"
      />
      <input
        value={draft.coupon_code}
        onChange={(e) =>
          setDraft({ ...draft, coupon_code: e.target.value.toUpperCase() })
        }
        placeholder="Coupon Code"
        className="rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2 font-mono text-[#D4AF37]"
      />
      <input
        value={draft.subtitle}
        onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
        placeholder="Subtitle"
        className="rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2 text-white sm:col-span-2"
      />
      <div className="flex items-center gap-3">
        <label className="text-[#a69d8b]">Discount %:</label>
        <input
          type="number"
          value={draft.discount_percent}
          onChange={(e) =>
            setDraft({ ...draft, discount_percent: Number(e.target.value) })
          }
          className="w-20 rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-2 py-1.5 text-white"
        />
        <label className="flex items-center gap-1.5 text-[#a69d8b]">
          <input
            type="checkbox"
            checked={draft.is_active}
            onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })}
          />
          Active
        </label>
        <label className="flex items-center gap-1.5 text-[#a69d8b]">
          <input
            type="checkbox"
            checked={draft.auto_apply}
            onChange={(e) =>
              setDraft({ ...draft, auto_apply: e.target.checked })
            }
          />
          Auto-Apply
        </label>
      </div>
      <div className="flex items-center justify-between gap-2">
        <input
          type="date"
          value={draft.expires_at || ""}
          onChange={(e) => setDraft({ ...draft, expires_at: e.target.value })}
          className="rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-1.5 text-white"
        />
        <button
          type="button"
          onClick={() => onSave(draft)}
          className="rounded-full bg-[#C9A227] px-5 py-2 font-semibold text-[#0d0d0d]"
        >
          Save Offer
        </button>
      </div>
    </div>
  );
}

function SettingsEditorCard({
  settings,
  onSave,
}: {
  settings: SiteSettings;
  onSave: (s: SiteSettings) => void;
}) {
  const [draft, setDraft] = useState(settings);
  const [holidayInput, setHolidayInput] = useState(
    settings.holidays.join(", ")
  );

  return (
    <div className="luxury-card mt-8 grid gap-4 rounded-2xl p-6 text-xs sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-[#a69d8b]">Spa Name</label>
        <input
          value={draft.spa_name}
          onChange={(e) => setDraft({ ...draft, spa_name: e.target.value })}
          className="w-full rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2 text-white"
        />
      </div>
      <div>
        <label className="mb-1 block text-[#a69d8b]">Phone Display</label>
        <input
          value={draft.phone}
          onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
          className="w-full rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2 text-white"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1 block text-[#a69d8b]">Address</label>
        <input
          value={draft.address}
          onChange={(e) => setDraft({ ...draft, address: e.target.value })}
          className="w-full rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2 text-white"
        />
      </div>
      <div>
        <label className="mb-1 block text-[#a69d8b]">Open Hour (0-23)</label>
        <input
          type="number"
          value={draft.open_hour}
          onChange={(e) =>
            setDraft({ ...draft, open_hour: Number(e.target.value) })
          }
          className="w-full rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2 text-white"
        />
      </div>
      <div>
        <label className="mb-1 block text-[#a69d8b]">Close Hour (0-23)</label>
        <input
          type="number"
          value={draft.close_hour}
          onChange={(e) =>
            setDraft({ ...draft, close_hour: Number(e.target.value) })
          }
          className="w-full rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2 text-white"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1 block text-[#a69d8b]">
          Holidays (comma-separated YYYY-MM-DD)
        </label>
        <input
          value={holidayInput}
          onChange={(e) => setHolidayInput(e.target.value)}
          placeholder="2026-12-25, 2027-01-26"
          className="w-full rounded-lg border border-[#C9A227]/30 bg-[#0d0d0d] px-3 py-2 text-white"
        />
      </div>
      <div className="sm:col-span-2">
        <button
          type="button"
          onClick={() =>
            onSave({
              ...draft,
              holidays: holidayInput
                .split(",")
                .map((x) => x.trim())
                .filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)),
            })
          }
          className="rounded-full bg-[#C9A227] px-6 py-2.5 font-semibold text-[#0d0d0d]"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
}
