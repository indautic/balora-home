import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { deletePhoto, photoExists } from "@/lib/properties";
import { deleteUploadedImage } from "@/lib/upload";
import { errorResponse, notFoundResponse, validId } from "@/lib/validate";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const { id } = await params;
    if (!validId(id) || !photoExists(id)) return notFoundResponse("Foto no encontrada.");

    const url = deletePhoto(id);
    if (url) await deleteUploadedImage(url);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
