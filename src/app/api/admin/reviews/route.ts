import { NextRequest, NextResponse } from "next/server";
import { deleteReview, updateReview } from "@/lib/db";
import { getAdminFromRequest } from "@/lib/security";

export async function PATCH(req: NextRequest) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Review id required" }, { status: 400 });
  }
  const review = await updateReview(body.id, {
    is_approved: Boolean(body.is_approved),
  });
  return NextResponse.json({ review });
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
  await deleteReview(id);
  return NextResponse.json({ ok: true });
}
