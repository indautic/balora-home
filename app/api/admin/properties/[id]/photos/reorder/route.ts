import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { getProperty, reorderPhotos } from "@/lib/properties";
import { ValidationError, errorResponse, notFoundResponse, readJson, validId } from "@/lib/validate";

/** Fija el orden de las fotos de una propiedad; la primera es la portada. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const { id } = await params;
    const property = validId(id) ? getProperty(id) : null;
    if (!property) return notFoundResponse("Propiedad no encontrada.");

    const body = await readJson(request);
    const ids = body.orderedIds;
    if (!Array.isArray(ids) || !ids.every((i) => typeof i === "string")) {
      throw new ValidationError("«orderedIds» debe ser una lista de identificadores de foto.");
    }
    const list = ids as string[];
    const current = new Set(property.photos.map((p) => p.id));
    if (
      list.length !== current.size ||
      new Set(list).size !== list.length ||
      !list.every((i) => current.has(i))
    ) {
      throw new ValidationError("«orderedIds» debe contener exactamente las fotos de la propiedad, sin repetir.");
    }

    reorderPhotos(id, list);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
