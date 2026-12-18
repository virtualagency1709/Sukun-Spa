import { NextRequest, NextResponse } from "next/server";
import { updateSettings } from "@/lib/db";
import { getAdminFromRequest } from "@/lib/security";

export async function PATCH(req: NextRequest) {
  const admin = await getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const settings = await updateSettings(body);
  return NextResponse.json({ settings });
}
