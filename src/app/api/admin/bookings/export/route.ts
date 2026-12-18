import { NextRequest, NextResponse } from "next/server";
import { getBookings } from "@/lib/db";
import { getAdminFromRequest } from "@/lib/security";

export const dynamic = "force-dynamic";

function csvCell(val: unknown): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(req: NextRequest) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = await getBookings();
  const header = [
    "Booking ID",
    "Customer Name",
    "Phone",
    "Email",
    "Service",
    "Duration (min)",
    "Date",
    "Time",
    "Base Price",
    "Discount",
    "Final Price",
    "Coupon",
    "Status",
    "Notes",
    "Created At",
  ].join(",");

  const rows = bookings.map((b) =>
    [
      csvCell(b.booking_code),
      csvCell(b.customer_name),
      csvCell(b.customer_phone),
      csvCell(b.customer_email || ""),
      csvCell(b.service_name),
      csvCell(b.duration_minutes),
      csvCell(b.booking_date),
      csvCell(b.time_slot),
      csvCell(b.base_price),
      csvCell(b.discount_amount),
      csvCell(b.final_price),
      csvCell(b.coupon_code || ""),
      csvCell(b.status),
      csvCell(b.notes || ""),
      csvCell(b.created_at),
    ].join(",")
  );

  const csv = [header, ...rows].join("\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sukun-spa-bookings.csv"',
    },
  });
}
