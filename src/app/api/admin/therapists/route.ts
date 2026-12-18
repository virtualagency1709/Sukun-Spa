import { NextRequest, NextResponse } from "next/server";
import { deleteTherapist, upsertTherapist } from "@/lib/db";
import { getAdminFromRequest } from "@/lib/security";

export async function POST(req: NextRequest) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  if (!body.name) {
    return NextResponse.json({ error: "Therapist name required" }, { status: 400 });
  }
  const therapist = await upsertTherapist(body);
  return NextResponse.json({ therapist });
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
  await deleteTherapist(id);
  return NextResponse.json({ ok: true });
}
