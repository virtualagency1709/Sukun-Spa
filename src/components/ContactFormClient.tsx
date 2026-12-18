"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";

export default function ContactFormClient() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
    website: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({
          ok: true,
          text: "Thank you! Our concierge will reach out shortly.",
        });
        setForm({ name: "", phone: "", email: "", message: "", website: "" });
      } else {
        setStatus({ ok: false, text: data.error || "Failed to send message." });
      }
    } catch {
      setStatus({ ok: false, text: "Network error. Please call us directly." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="luxury-card space-y-4 rounded-2xl p-6 sm:p-8">
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold text-white">
        Send Us a Message
      </h2>
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />
      <input
        type="text"
        required
        placeholder="Your Name *"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
      />
      <input
        type="tel"
        required
        placeholder="Phone / WhatsApp *"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
      />
      <input
        type="email"
        placeholder="Email (optional)"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
      />
      <textarea
        rows={4}
        required
        placeholder="How can we assist you?"
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        className="w-full rounded-xl border border-[#C9A227]/30 bg-[#0d0d0d] px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
      />

      {status && (
        <p
          className={`text-xs ${
            status.ok ? "text-emerald-400" : "text-red-300"
          }`}
        >
          {status.text}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] py-3.5 text-sm font-semibold uppercase tracking-wider text-[#0d0d0d]"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        Send Inquiry
      </button>
    </form>
  );
}
