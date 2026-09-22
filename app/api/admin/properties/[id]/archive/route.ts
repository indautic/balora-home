import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { archiveProperty } from "@/lib/properties";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  archiveProperty(id);
  return NextResponse.json({ ok: true });
}
