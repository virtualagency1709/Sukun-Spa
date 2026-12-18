import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createBooking,
  getBookings,
  getOffers,
  getServices,
  getSettings,
  getTherapists,
} from "@/lib/db";
import { sendBookingConfirmations } from "@/lib/notifications";
import {
  checkRateLimit,
  getClientIp,
  isValidPhone,
  sanitizePhone,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";
import { generateAvailableSlots, getNowInDelhi } from "@/lib/slots";
import type { Booking } from "@/lib/types";

const bookingSchema = z.object({
  customer_name: z.string().min(2).max(100),
  customer_phone: z.string().min(10).max(20),
  customer_email: z.string().email().optional().or(z.literal("")),
  service_id: z.string().min(1),
  duration_minutes: z.number().int().min(15).max(180),
  booking_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time_slot: z.string().regex(/^\d{2}:\d{2}$/),
  coupon_code: z.string().max(40).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
  captcha_answer: z.number().int(),
  captcha_expected: z.number().int(),
  website: z.string().optional(), // honeypot
});

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }

    const ip = getClientIp(req);
    const rl = checkRateLimit(`booking:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Please try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const raw = await req.json();
    const parsed = bookingSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check all required fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Honeypot & simple anti-bot math check
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({ error: "Spam detected" }, { status: 400 });
    }
    if (data.captcha_answer !== data.captcha_expected) {
      return NextResponse.json(
        { error: "Verification answer is incorrect. Please try again." },
        { status: 400 }
      );
    }

    const cleanPhone = sanitizePhone(data.customer_phone);
    if (!isValidPhone(cleanPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    const [settings, services, bookings, therapists, offers] = await Promise.all([
      getSettings(),
      getServices(false),
      getBookings(),
      getTherapists(),
      getOffers(false),
    ]);

    const service = services.find((s) => s.id === data.service_id);
    if (!service) {
      return NextResponse.json({ error: "Selected service is unavailable." }, { status: 404 });
    }

    const durationObj =
      service.durations.find((d) => d.minutes === data.duration_minutes) ||
      service.durations[0];

    if (!durationObj) {
      return NextResponse.json({ error: "Invalid service duration." }, { status: 400 });
    }

    // Real-time slot availability check (prevents double booking)
    const slots = generateAvailableSlots({
      date: data.booking_date,
      durationMinutes: durationObj.minutes,
      settings,
      bookings,
      therapists,
    });
    const matchedSlot = slots.find(
      (s) => s.time === data.time_slot && s.available
    );
    if (!matchedSlot) {
      return NextResponse.json(
        { error: "This time slot was just booked or is unavailable. Please pick another slot." },
        { status: 409 }
      );
    }

    // Offer / coupon calculation (auto-apply active offer if none typed)
    const { dateStr: todayDelhi } = getNowInDelhi();
    const validOffers = offers.filter(
      (o) => o.is_active && (!o.expires_at || o.expires_at >= todayDelhi)
    );
    const requestedCode = sanitizeText(data.coupon_code || "", 40).toUpperCase();
    const matchedOffer = requestedCode
      ? validOffers.find((o) => o.coupon_code.toUpperCase() === requestedCode)
      : validOffers.find((o) => o.auto_apply);

    const basePrice = durationObj.price;
    const discountAmount = matchedOffer
      ? Math.round((basePrice * matchedOffer.discount_percent) / 100)
      : 0;
    const finalPrice = Math.max(0, basePrice - discountAmount);

    const bookingCode = `SKN-${Math.random()
      .toString(36)
      .substring(2, 7)
      .toUpperCase()}`;
    const manageToken = crypto.randomBytes(20).toString("hex");
    const nowIso = new Date().toISOString();

    const booking: Booking = {
      id: crypto.randomUUID(),
      booking_code: bookingCode,
      manage_token: manageToken,
      customer_name: sanitizeText(data.customer_name, 100),
      customer_phone: cleanPhone,
      customer_email: data.customer_email
        ? sanitizeText(data.customer_email, 120)
        : null,
      service_id: service.id,
      service_name: service.name,
      duration_minutes: durationObj.minutes,
      booking_date: data.booking_date,
      time_slot: data.time_slot,
      base_price: basePrice,
      discount_amount: discountAmount,
      final_price: finalPrice,
      coupon_code: matchedOffer ? matchedOffer.coupon_code : null,
      notes: data.notes ? sanitizeText(data.notes, 500) : null,
      status: "confirmed",
      reminder_24h_sent: false,
      reminder_2h_sent: false,
      review_requested: false,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const saved = await createBooking(booking);

    // Fire-and-forget customer + owner notifications
    await sendBookingConfirmations(saved, settings);

    return NextResponse.json(
      {
        booking: saved,
        manageUrl: `/booking/manage/${saved.manage_token}`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/bookings]", err);
    return NextResponse.json(
      { error: "Unable to complete booking right now." },
      { status: 500 }
    );
  }
}
