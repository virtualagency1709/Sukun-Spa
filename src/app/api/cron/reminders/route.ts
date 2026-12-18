import { NextRequest, NextResponse } from "next/server";
import { getBookings, getSettings, updateBooking } from "@/lib/db";
import { sendBookingReminder, sendReviewRequest } from "@/lib/notifications";
import { getAdminFromRequest } from "@/lib/security";

export const dynamic = "force-dynamic";

function parseIstDateTime(dateStr: string, timeSlot: string): number {
  return new Date(`${dateStr}T${timeSlot}:00+05:30`).getTime();
}

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const isCronAuthorized =
    cronSecret && authHeader === `Bearer ${cronSecret}`;
  const isAdmin = await getAdminFromRequest(req);

  if (!isCronAuthorized && !isAdmin && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [bookings, settings] = await Promise.all([
    getBookings(),
    getSettings(),
  ]);

  const nowMs = Date.now();
  let sent24h = 0;
  let sent2h = 0;
  let sentReviews = 0;

  for (const b of bookings) {
    if (b.status === "cancelled") continue;

    const apptMs = parseIstDateTime(b.booking_date, b.time_slot);
    const diffHours = (apptMs - nowMs) / (1000 * 60 * 60);

    // 24-hour reminder window (between 20h and 25h before appointment)
    if (
      b.status === "confirmed" &&
      !b.reminder_24h_sent &&
      diffHours <= 25 &&
      diffHours > 3
    ) {
      await sendBookingReminder(b, settings, "24h");
      await updateBooking(b.id, { reminder_24h_sent: true });
      sent24h++;
    }

    // 2-hour reminder window (between 0.5h and 2.5h before appointment)
    if (
      b.status === "confirmed" &&
      !b.reminder_2h_sent &&
      diffHours <= 2.5 &&
      diffHours > 0.25
    ) {
      await sendBookingReminder(b, settings, "2h");
      await updateBooking(b.id, { reminder_2h_sent: true });
      sent2h++;
    }

    // Post-appointment review request (2+ hours after appointment ends)
    const endMs = apptMs + b.duration_minutes * 60_000;
    if (
      !b.review_requested &&
      (b.status === "completed" || nowMs > endMs + 2 * 3600_000)
    ) {
      await sendReviewRequest(b, settings);
      await updateBooking(b.id, {
        review_requested: true,
        status: "completed",
      });
      sentReviews++;
    }
  }

  return NextResponse.json({
    ok: true,
    sent24h,
    sent2h,
    sentReviews,
    checkedAt: new Date().toISOString(),
  });
}
