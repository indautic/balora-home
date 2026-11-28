import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { getProperty, restoreProperty } from "@/lib/properties";
import { notFoundResponse, validId } from "@/lib/validate";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  if (!validId(id) || !getProperty(id)) return notFoundResponse("Propiedad no encontrada.");

  restoreProperty(id);
  return NextResponse.json({ ok: true });
}
