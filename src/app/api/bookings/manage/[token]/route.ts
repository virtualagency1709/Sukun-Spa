import { NextRequest, NextResponse } from "next/server";
import {
  getBookingByToken,
  getBookings,
  getSettings,
  getTherapists,
  updateBooking,
} from "@/lib/db";
import { sendWhatsApp } from "@/lib/notifications";
import { verifySameOrigin } from "@/lib/security";
import { formatTime12h, generateAvailableSlots } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const booking = await getBookingByToken(token);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    const settings = await getSettings();
    return NextResponse.json({ booking, settings });
  } catch (err) {
    console.error("[GET /api/bookings/manage]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }

    const { token } = await context.params;
    const booking = await getBookingByToken(token);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    if (booking.status === "cancelled" || booking.status === "completed") {
      return NextResponse.json(
        { error: `Cannot modify a ${booking.status} booking.` },
        { status: 400 }
      );
    }

    const body = await req.json();
    const settings = await getSettings();

    if (body.action === "cancel") {
      const updated = await updateBooking(booking.id, { status: "cancelled" });
      await sendWhatsApp({
        to: booking.customer_phone,
        message: `Your ${settings.spa_name} booking (${booking.booking_code}) has been cancelled as requested. We hope to welcome you soon.`,
      });
      return NextResponse.json({ booking: updated });
    }

    if (body.action === "reschedule") {
      const newDate = String(body.booking_date || "");
      const newSlot = String(body.time_slot || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate) || !/^\d{2}:\d{2}$/.test(newSlot)) {
        return NextResponse.json({ error: "Invalid date or time slot" }, { status: 400 });
      }

      const [bookings, therapists] = await Promise.all([
        getBookings(),
        getTherapists(),
      ]);

      // Exclude current booking so its own slot isn't blocking itself if same day
      const otherBookings = bookings.filter((b) => b.id !== booking.id);
      const slots = generateAvailableSlots({
        date: newDate,
        durationMinutes: booking.duration_minutes,
        settings,
        bookings: otherBookings,
        therapists,
      });

      const available = slots.find((s) => s.time === newSlot && s.available);
      if (!available) {
        return NextResponse.json(
          { error: "Selected slot is not available. Please choose another." },
          { status: 409 }
        );
      }

      const updated = await updateBooking(booking.id, {
        booking_date: newDate,
        time_slot: newSlot,
        reminder_24h_sent: false,
        reminder_2h_sent: false,
      });

      await sendWhatsApp({
        to: booking.customer_phone,
        message: `✨ *${settings.spa_name} — Rescheduled*\nYour booking ${booking.booking_code} is now set for ${newDate} at ${formatTime12h(newSlot)}.`,
      });

      return NextResponse.json({ booking: updated });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("[PATCH /api/bookings/manage]", err);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
