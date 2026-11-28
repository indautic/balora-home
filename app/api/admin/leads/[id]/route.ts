import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { deleteLead, leadExists, updateLeadStatus, type LeadStatus } from "@/lib/leads";
import { ValidationError, errorResponse, notFoundResponse, readJson, validId } from "@/lib/validate";

const VALID_STATUSES: LeadStatus[] = ["new", "contacted", "archived"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const { id } = await params;
    if (!validId(id) || !leadExists(id)) return notFoundResponse("Lead no encontrado.");

    const body = await readJson(request);
    const status = body.status;
    if (typeof status !== "string" || !VALID_STATUSES.includes(status as LeadStatus)) {
      throw new ValidationError("Estado no válido. Usa: new, contacted o archived.");
    }

    updateLeadStatus(id, status as LeadStatus);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

/** Derecho de supresión: borra el lead de forma definitiva. */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  if (!validId(id) || !leadExists(id)) return notFoundResponse("Lead no encontrado.");

  deleteLead(id);
  return NextResponse.json({ ok: true });
}
