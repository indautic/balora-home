import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { getLeads } from "@/lib/leads";

export async function GET(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  return NextResponse.json(getLeads());
}
