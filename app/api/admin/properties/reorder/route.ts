import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { reorderProperties } from "@/lib/properties";

export async function POST(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const body = (await request.json()) as { orderedIds?: string[] };
  if (!Array.isArray(body.orderedIds)) {
    return NextResponse.json({ error: "orderedIds requerido." }, { status: 400 });
  }

  reorderProperties(body.orderedIds);
  return NextResponse.json({ ok: true });
}
