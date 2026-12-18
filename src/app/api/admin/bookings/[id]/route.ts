import { NextRequest, NextResponse } from "next/server";
import { getBookingById, getSettings, updateBooking } from "@/lib/db";
import { sendReviewRequest, sendWhatsApp } from "@/lib/notifications";
import { getAdminFromRequest } from "@/lib/security";
import { formatTime12h } from "@/lib/slots";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await getBookingById(id);
  if (!existing) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const body = await req.json();
  const updated = await updateBooking(id, {
    status: body.status ?? existing.status,
    booking_date: body.booking_date ?? existing.booking_date,
    time_slot: body.time_slot ?? existing.time_slot,
    notes: body.notes ?? existing.notes,
  });

  if (updated) {
    const settings = await getSettings();
    if (body.status === "completed" && !updated.review_requested) {
      await sendReviewRequest(updated, settings);
      await updateBooking(id, { review_requested: true });
    } else if (
      body.booking_date &&
      body.time_slot &&
      (body.booking_date !== existing.booking_date ||
        body.time_slot !== existing.time_slot)
    ) {
      await sendWhatsApp({
        to: updated.customer_phone,
        message: `✨ *${settings.spa_name}* — Your booking ${updated.booking_code} has been rescheduled to ${updated.booking_date} at ${formatTime12h(updated.time_slot)}.`,
      });
    }
  }

  return NextResponse.json({ booking: updated });
}
