import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { addPhoto, deleteProperty, getProperty, updateProperty } from "@/lib/properties";
import { deletePropertyUploads, prepareImages, saveImage } from "@/lib/upload";
import {
  errorResponse,
  getImageFiles,
  notFoundResponse,
  parsePropertyForm,
  readForm,
  validId,
} from "@/lib/validate";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const property = validId(id) ? getProperty(id) : null;
  if (!property) return notFoundResponse("Propiedad no encontrada.");

  return NextResponse.json(property);
}

export async function PUT(request: Request, { params }: Ctx) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const { id } = await params;
    if (!validId(id) || !getProperty(id)) return notFoundResponse("Propiedad no encontrada.");

    const form = await readForm(request);
    const input = parsePropertyForm(form);
    const images = await prepareImages(getImageFiles(form, "photos"));

    updateProperty(id, input);
    for (const img of images) addPhoto(id, await saveImage(img, `properties/${id}`));

    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const { id } = await params;
    if (!validId(id) || !getProperty(id)) return notFoundResponse("Propiedad no encontrada.");

    deleteProperty(id);
    await deletePropertyUploads(id); // borra también su carpeta de fotos
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
