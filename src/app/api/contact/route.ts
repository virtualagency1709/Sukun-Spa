import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createContactMessage, getSettings } from "@/lib/db";
import { sendEmail } from "@/lib/notifications";
import {
  checkRateLimit,
  getClientIp,
  isValidPhone,
  sanitizePhone,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().min(10).max(20),
  email: z.string().email().optional().or(z.literal("")),
  message: z.string().min(5).max(1000),
  website: z.string().optional(), // honeypot
});

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }
    const ip = getClientIp(req);
    const rl = checkRateLimit(`contact:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many messages" }, { status: 429 });
    }

    const raw = await req.json();
    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill in your name, phone, and message." },
        { status: 400 }
      );
    }

    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ error: "Spam detected" }, { status: 400 });
    }

    const cleanPhone = sanitizePhone(parsed.data.phone);
    if (!isValidPhone(cleanPhone)) {
      return NextResponse.json(
        { error: "Please provide a valid phone number." },
        { status: 400 }
      );
    }

    const msg = await createContactMessage({
      id: crypto.randomUUID(),
      name: sanitizeText(parsed.data.name, 100),
      phone: cleanPhone,
      email: parsed.data.email ? sanitizeText(parsed.data.email, 120) : null,
      message: sanitizeText(parsed.data.message, 1000),
      created_at: new Date().toISOString(),
    });

    const settings = await getSettings();
    const ownerEmail = process.env.OWNER_EMAIL || settings.email;
    await sendEmail({
      to: ownerEmail,
      subject: `New Website Inquiry from ${msg.name}`,
      html: `<p><strong>Name:</strong> ${msg.name}</p><p><strong>Phone:</strong> ${msg.phone}</p><p><strong>Email:</strong> ${msg.email || "N/A"}</p><p><strong>Message:</strong> ${msg.message}</p>`,
      text: `Name: ${msg.name}\nPhone: ${msg.phone}\nMessage: ${msg.message}`,
    });

    return NextResponse.json({ ok: true, id: msg.id }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/contact]", err);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
