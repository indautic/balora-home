import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import {
  addPhoto,
  createProperty,
  getActiveProperties,
  getArchivedProperties,
} from "@/lib/properties";
import { prepareImages, saveImage } from "@/lib/upload";
import { errorResponse, getImageFiles, parsePropertyForm, readForm } from "@/lib/validate";

export async function GET(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  return NextResponse.json({
    active: getActiveProperties(),
    archived: getArchivedProperties(),
  });
}

export async function POST(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const form = await readForm(request);
    const input = parsePropertyForm(form);
    const images = await prepareImages(getImageFiles(form, "photos"));

    const id = createProperty(input);
    for (const img of images) addPhoto(id, await saveImage(img, `properties/${id}`));

    return NextResponse.json({ id }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
