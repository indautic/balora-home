import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { getExistingPropertyIds, reorderProperties } from "@/lib/properties";
import { ValidationError, errorResponse, readJson } from "@/lib/validate";

export async function POST(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const body = await readJson(request);
    const ids = body.orderedIds;
    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      ids.length > 500 ||
      !ids.every((i) => typeof i === "string")
    ) {
      throw new ValidationError("«orderedIds» debe ser una lista de identificadores.");
    }
    const list = ids as string[];
    if (new Set(list).size !== list.length) {
      throw new ValidationError("«orderedIds» contiene identificadores repetidos.");
    }
    const existing = getExistingPropertyIds();
    if (!list.every((i) => existing.has(i))) {
      throw new ValidationError("«orderedIds» contiene propiedades que no existen.");
    }

    reorderProperties(list);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
