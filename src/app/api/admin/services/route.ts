import { NextRequest, NextResponse } from "next/server";
import { deleteService, upsertService } from "@/lib/db";
import { getAdminFromRequest } from "@/lib/security";

export async function POST(req: NextRequest) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  if (!body.name) {
    return NextResponse.json({ error: "Service name required" }, { status: 400 });
  }
  const service = await upsertService(body);
  return NextResponse.json({ service });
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
  await deleteService(id);
  return NextResponse.json({ ok: true });
}
