import { NextRequest, NextResponse } from "next/server";
import { deleteOffer, upsertOffer } from "@/lib/db";
import { getAdminFromRequest } from "@/lib/security";

export async function POST(req: NextRequest) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  if (!body.title || !body.coupon_code) {
    return NextResponse.json(
      { error: "Title and coupon code are required" },
      { status: 400 }
    );
  }
  const offer = await upsertOffer(body);
  return NextResponse.json({ offer });
}

export async function DELETE(req: NextRequest) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  await deleteOffer(id);
  return NextResponse.json({ ok: true });
}
