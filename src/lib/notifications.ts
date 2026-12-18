import nodemailer from "nodemailer";
import type { Booking, SiteSettings } from "./types";
import { formatTime12h } from "./slots";

function getBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ ok: boolean; provider: string }> {
  const { to, subject, html, text } = params;
  if (!to) return { ok: false, provider: "none" };

  // Option 1: Resend API
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.SMTP_FROM || "Sukun Spa <onboarding@resend.dev>",
          to: [to],
          subject,
          html,
          text,
        }),
      });
      if (res.ok) return { ok: true, provider: "resend" };
      console.error("[Email/Resend] Error:", await res.text());
    } catch (err) {
      console.error("[Email/Resend] Failed:", err);
    }
  }

  // Option 2: Nodemailer SMTP
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        html,
        text,
      });
      return { ok: true, provider: "smtp" };
    } catch (err) {
      console.error("[Email/SMTP] Failed:", err);
    }
  }

  console.info(`[Email Preview -> ${to}] ${subject}\n${text}`);
  return { ok: false, provider: "console-log" };
}

export async function sendWhatsApp(params: {
  to: string;
  message: string;
}): Promise<{ ok: boolean; provider: string }> {
  const { to, message } = params;
  const phone = normalizeWhatsAppPhone(to);
  if (!phone) return { ok: false, provider: "none" };

  const provider = (process.env.WHATSAPP_PROVIDER || "meta").toLowerCase();

  // Option 1: Meta WhatsApp Cloud API
  if (
    provider === "meta" &&
    process.env.WHATSAPP_ACCESS_TOKEN &&
    process.env.WHATSAPP_PHONE_NUMBER_ID
  ) {
    try {
      const url = `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phone,
          type: "text",
          text: { body: message },
        }),
      });
      if (res.ok) return { ok: true, provider: "meta" };
      console.error("[WhatsApp/Meta] Error:", await res.text());
    } catch (err) {
      console.error("[WhatsApp/Meta] Failed:", err);
    }
  }

  // Option 2: Twilio WhatsApp
  if (
    provider === "twilio" &&
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_WHATSAPP_FROM
  ) {
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const auth = Buffer.from(
        `${sid}:${process.env.TWILIO_AUTH_TOKEN}`
      ).toString("base64");
      const body = new URLSearchParams({
        From: process.env.TWILIO_WHATSAPP_FROM,
        To: `whatsapp:+${phone}`,
        Body: message,
      });
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: body.toString(),
        }
      );
      if (res.ok) return { ok: true, provider: "twilio" };
      console.error("[WhatsApp/Twilio] Error:", await res.text());
    } catch (err) {
      console.error("[WhatsApp/Twilio] Failed:", err);
    }
  }

  console.info(`[WhatsApp Preview -> +${phone}]\n${message}`);
  return { ok: false, provider: "console-log" };
}

function buildLuxuryEmailHtml(
  spaName: string,
  heading: string,
  bodyHtml: string
): string {
  return `
  <div style="background:#0d0d0d;color:#f5f0e6;font-family:Georgia,serif;padding:32px 20px;">
    <div style="max-width:560px;margin:0 auto;border:1px solid #C9A227;border-radius:12px;padding:32px;background:#141414;">
      <p style="color:#C9A227;letter-spacing:3px;font-size:12px;text-transform:uppercase;margin:0 0 8px;">${spaName}</p>
      <h1 style="color:#ffffff;font-size:24px;margin:0 0 20px;font-weight:normal;">${heading}</h1>
      <div style="font-family:Arial,sans-serif;color:#d6d0c4;font-size:14px;line-height:1.7;">
        ${bodyHtml}
      </div>
      <hr style="border:none;border-top:1px solid #2a2416;margin:24px 0;" />
      <p style="font-family:Arial,sans-serif;color:#8f8776;font-size:12px;margin:0;">
        Walk In &amp; Feel The Difference • Visit us for ultimate relaxation and wellness
      </p>
    </div>
  </div>`;
}

export async function sendBookingConfirmations(
  booking: Booking,
  settings: SiteSettings
): Promise<void> {
  const manageUrl = `${getBaseUrl()}/booking/manage/${booking.manage_token}`;
  const timeLabel = formatTime12h(booking.time_slot);

  const customerWa = [
    `✨ *${settings.spa_name} — Booking Confirmed*`,
    ``,
    `Namaste ${booking.customer_name},`,
    `Your wellness ritual is confirmed.`,
    ``,
    `• *Booking ID:* ${booking.booking_code}`,
    `• *Service:* ${booking.service_name} (${booking.duration_minutes} min)`,
    `• *Date:* ${booking.booking_date}`,
    `• *Time:* ${timeLabel}`,
    `• *Total:* ₹${booking.final_price.toLocaleString("en-IN")}${
      booking.coupon_code ? ` (Offer ${booking.coupon_code} applied)` : ""
    }`,
    ``,
    `Need to reschedule or cancel? Manage anytime:`,
    manageUrl,
    ``,
    `📍 ${settings.address}`,
  ].join("\n");

  const tasks: Promise<unknown>[] = [
    sendWhatsApp({ to: booking.customer_phone, message: customerWa }),
  ];

  if (booking.customer_email) {
    const html = buildLuxuryEmailHtml(
      settings.spa_name,
      "Your Sanctuary Awaits",
      `
        <p>Namaste <strong>${booking.customer_name}</strong>,</p>
        <p>Thank you for choosing ${settings.spa_name}. Your appointment has been confirmed:</p>
        <ul>
          <li><strong>Booking ID:</strong> ${booking.booking_code}</li>
          <li><strong>Treatment:</strong> ${booking.service_name} (${booking.duration_minutes} min)</li>
          <li><strong>Date &amp; Time:</strong> ${booking.booking_date} at ${timeLabel}</li>
          <li><strong>Amount:</strong> ₹${booking.final_price.toLocaleString("en-IN")}</li>
        </ul>
        <p><a href="${manageUrl}" style="display:inline-block;background:#C9A227;color:#0d0d0d;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:bold;">Reschedule or Cancel Booking</a></p>
        <p>Location: ${settings.address}</p>
      `
    );
    tasks.push(
      sendEmail({
        to: booking.customer_email,
        subject: `Booking Confirmed (${booking.booking_code}) — ${settings.spa_name}`,
        html,
        text: customerWa,
      })
    );
  }

  // Owner notifications
  const ownerWa = [
    `🔔 *New Booking: ${booking.booking_code}*`,
    `Guest: ${booking.customer_name} (${booking.customer_phone})`,
    `Service: ${booking.service_name} (${booking.duration_minutes}m)`,
    `When: ${booking.booking_date} at ${timeLabel}`,
    `Amount: ₹${booking.final_price.toLocaleString("en-IN")}`,
  ].join("\n");

  const ownerPhone = process.env.OWNER_WHATSAPP || settings.whatsapp_number;
  tasks.push(sendWhatsApp({ to: ownerPhone, message: ownerWa }));

  const ownerEmail = process.env.OWNER_EMAIL || settings.email;
  if (ownerEmail) {
    tasks.push(
      sendEmail({
        to: ownerEmail,
        subject: `New Booking ${booking.booking_code} — ${booking.customer_name}`,
        html: buildLuxuryEmailHtml(
          settings.spa_name,
          `New Booking: ${booking.booking_code}`,
          `<p><strong>Guest:</strong> ${booking.customer_name} (${booking.customer_phone})</p>
           <p><strong>Service:</strong> ${booking.service_name} (${booking.duration_minutes} min)</p>
           <p><strong>Date &amp; Time:</strong> ${booking.booking_date} at ${timeLabel}</p>
           <p><strong>Amount:</strong> ₹${booking.final_price.toLocaleString("en-IN")}</p>
           ${booking.notes ? `<p><strong>Notes:</strong> ${booking.notes}</p>` : ""}`
        ),
        text: ownerWa,
      })
    );
  }

  await Promise.allSettled(tasks);
}

export async function sendBookingReminder(
  booking: Booking,
  settings: SiteSettings,
  windowType: "24h" | "2h"
): Promise<void> {
  const manageUrl = `${getBaseUrl()}/booking/manage/${booking.manage_token}`;
  const timeLabel = formatTime12h(booking.time_slot);
  const leadText =
    windowType === "24h"
      ? "tomorrow"
      : "in about 2 hours";

  const msg = [
    `🕯️ *${settings.spa_name} Reminder*`,
    `Namaste ${booking.customer_name}, we look forward to welcoming you ${leadText}!`,
    `• *Service:* ${booking.service_name} (${booking.duration_minutes} min)`,
    `• *When:* ${booking.booking_date} at ${timeLabel}`,
    `• *Booking ID:* ${booking.booking_code}`,
    `Manage or reschedule: ${manageUrl}`,
  ].join("\n");

  const tasks: Promise<unknown>[] = [
    sendWhatsApp({ to: booking.customer_phone, message: msg }),
  ];

  if (booking.customer_email) {
    tasks.push(
      sendEmail({
        to: booking.customer_email,
        subject: `Appointment Reminder (${booking.booking_code}) — ${settings.spa_name}`,
        html: buildLuxuryEmailHtml(
          settings.spa_name,
          `Your Appointment is ${windowType === "24h" ? "Tomorrow" : "In 2 Hours"}`,
          `<p>Namaste <strong>${booking.customer_name}</strong>,</p>
           <p>This is a gentle reminder for your <strong>${booking.service_name}</strong> (${booking.duration_minutes} min) on <strong>${booking.booking_date}</strong> at <strong>${timeLabel}</strong>.</p>
           <p><a href="${manageUrl}" style="color:#C9A227;">Reschedule or Cancel</a></p>`
        ),
        text: msg,
      })
    );
  }

  await Promise.allSettled(tasks);
}

export async function sendReviewRequest(
  booking: Booking,
  settings: SiteSettings
): Promise<void> {
  const reviewUrl = `${getBaseUrl()}/?review=1&service=${encodeURIComponent(
    booking.service_name
  )}#reviews`;
  const msg = [
    `🌸 *Thank you for visiting ${settings.spa_name}*`,
    `Namaste ${booking.customer_name}, we hope you loved your ${booking.service_name}.`,
    `Share your 30-second feedback here: ${reviewUrl}`,
  ].join("\n");

  const tasks: Promise<unknown>[] = [
    sendWhatsApp({ to: booking.customer_phone, message: msg }),
  ];

  if (booking.customer_email) {
    tasks.push(
      sendEmail({
        to: booking.customer_email,
        subject: `How was your visit to ${settings.spa_name}?`,
        html: buildLuxuryEmailHtml(
          settings.spa_name,
          "We Value Your Experience",
          `<p>Namaste <strong>${booking.customer_name}</strong>,</p>
           <p>Thank you for choosing ${settings.spa_name} for your ${booking.service_name}. We would be honored to hear your thoughts.</p>
           <p><a href="${reviewUrl}" style="display:inline-block;background:#C9A227;color:#0d0d0d;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:bold;">Leave a Review</a></p>`
        ),
        text: msg,
      })
    );
  }

  await Promise.allSettled(tasks);
}
