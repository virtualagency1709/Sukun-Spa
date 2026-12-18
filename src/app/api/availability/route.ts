import { NextRequest, NextResponse } from "next/server";
import { getBookings, getSettings, getTherapists } from "@/lib/db";
import { generateAvailableSlots, getNowInDelhi } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") || getNowInDelhi().dateStr;
    const duration = Number(searchParams.get("duration") || "60");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Invalid date format" }, { status: 400 });
    }

    const [settings, bookings, therapists] = await Promise.all([
      getSettings(),
      getBookings(),
      getTherapists(),
    ]);

    const slots = generateAvailableSlots({
      date,
      durationMinutes: Number.isFinite(duration) && duration > 0 ? duration : 60,
      settings,
      bookings,
      therapists,
    });

    const isHoliday = settings.holidays.includes(date);
    const isPast = date < getNowInDelhi().dateStr;

    return NextResponse.json({
      date,
      duration,
      isHoliday,
      isPast,
      slots,
    });
  } catch (err) {
    console.error("[GET /api/availability]", err);
    return NextResponse.json(
      { error: "Failed to load availability" },
      { status: 500 }
    );
  }
}
