import { NextResponse } from "next/server";
import { getOffers, getReviews, getServices, getSettings } from "@/lib/db";
import { getNowInDelhi } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [settings, services, offers, reviews] = await Promise.all([
      getSettings(),
      getServices(false),
      getOffers(false),
      getReviews(true),
    ]);

    const { dateStr } = getNowInDelhi();
    const activeOffers = offers.filter(
      (o) => !o.expires_at || o.expires_at >= dateStr
    );

    return NextResponse.json({
      settings,
      services,
      activeOffer: activeOffers[0] || null,
      offers: activeOffers,
      reviews,
    });
  } catch (err) {
    console.error("[GET /api/public/bootstrap]", err);
    return NextResponse.json(
      { error: "Failed to load site data" },
      { status: 500 }
    );
  }
}
