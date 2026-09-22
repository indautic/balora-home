import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { updateLeadStatus, type LeadStatus } from "@/lib/leads";

const VALID_STATUSES: LeadStatus[] = ["new", "contacted", "archived"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const body = (await request.json()) as { status?: string };
  if (!body.status || !VALID_STATUSES.includes(body.status as LeadStatus)) {
    return NextResponse.json({ error: "status inválido." }, { status: 400 });
  }

  updateLeadStatus(id, body.status as LeadStatus);
  return NextResponse.json({ ok: true });
}
