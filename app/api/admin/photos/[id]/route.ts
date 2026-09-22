import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { deletePhoto } from "@/lib/properties";
import { deleteUploadedImage } from "@/lib/upload";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const url = deletePhoto(id);
  if (url) await deleteUploadedImage(url);
  return NextResponse.json({ ok: true });
}
