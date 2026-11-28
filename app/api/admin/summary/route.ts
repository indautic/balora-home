import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { getSummary } from "@/lib/stats";

export async function GET(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  return NextResponse.json(getSummary());
}
