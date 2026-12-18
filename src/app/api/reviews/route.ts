import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createReview, getReviews } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const reviewSchema = z.object({
  customer_name: z.string().min(2).max(80),
  service_name: z.string().min(2).max(80).optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(8).max(600),
});

export async function GET() {
  const reviews = await getReviews(true);
  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }
    const ip = getClientIp(req);
    const rl = checkRateLimit(`review:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many submissions" }, { status: 429 });
    }

    const raw = await req.json();
    const parsed = reviewSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide your name, rating, and a short review." },
        { status: 400 }
      );
    }

    const review = await createReview({
      id: crypto.randomUUID(),
      booking_id: null,
      customer_name: sanitizeText(parsed.data.customer_name, 80),
      service_name: sanitizeText(
        parsed.data.service_name || "Wellness Session",
        80
      ),
      rating: parsed.data.rating,
      comment: sanitizeText(parsed.data.comment, 600),
      is_approved: false, // Requires admin approval before public display
      created_at: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        review,
        message: "Thank you! Your review has been submitted for approval.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/reviews]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
