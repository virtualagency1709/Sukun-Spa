import { NextRequest, NextResponse } from "next/server";
import {
  getBookings,
  getContactMessages,
  getOffers,
  getReviews,
  getServices,
  getSettings,
  getTherapists,
} from "@/lib/db";
import { getAdminFromRequest } from "@/lib/security";
import { getNowInDelhi } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [bookings, services, offers, therapists, reviews, settings, messages] =
    await Promise.all([
      getBookings(),
      getServices(true),
      getOffers(true),
      getTherapists(),
      getReviews(false),
      getSettings(),
      getContactMessages(),
    ]);

  const { dateStr: today } = getNowInDelhi();
  const activeBookings = bookings.filter((b) => b.status !== "cancelled");
  const totalRevenue = activeBookings.reduce((s, b) => s + b.final_price, 0);
  const todayBookings = activeBookings.filter(
    (b) => b.booking_date === today
  ).length;
  const pendingReviews = reviews.filter((r) => !r.is_approved).length;

  // Group revenue by service for simple chart
  const byServiceMap = new Map<string, { name: string; count: number; revenue: number }>();
  for (const b of activeBookings) {
    const cur = byServiceMap.get(b.service_name) || {
      name: b.service_name,
      count: 0,
      revenue: 0,
    };
    cur.count += 1;
    cur.revenue += b.final_price;
    byServiceMap.set(b.service_name, cur);
  }

  return NextResponse.json({
    bookings,
    services,
    offers,
    therapists,
    reviews,
    settings,
    messages,
    analytics: {
      totalBookings: bookings.length,
      confirmedBookings: bookings.filter((b) => b.status === "confirmed").length,
      completedBookings: bookings.filter((b) => b.status === "completed").length,
      cancelledBookings: bookings.filter((b) => b.status === "cancelled").length,
      todayBookings,
      totalRevenue,
      pendingReviews,
      serviceBreakdown: Array.from(byServiceMap.values()),
    },
  });
}
