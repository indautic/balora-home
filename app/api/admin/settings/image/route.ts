import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { getAllSettings, setSetting, SETTINGS_KEYS } from "@/lib/settings";
import { deleteUploadedImage, prepareImage, saveImage } from "@/lib/upload";
import { ValidationError, errorResponse, getImageFiles, readForm, text } from "@/lib/validate";

const VALID_KEYS: string[] = Object.values(SETTINGS_KEYS);

export async function POST(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const form = await readForm(request);
    const key = text(form, "key", "Clave", { required: true, max: 60 });
    if (!VALID_KEYS.includes(key)) {
      throw new ValidationError(`Clave de ajuste no válida. Usa: ${VALID_KEYS.join(", ")}.`);
    }
    const files = getImageFiles(form, "image");
    if (files.length !== 1) {
      throw new ValidationError("Envía exactamente una imagen en el campo «image».");
    }

    const img = await prepareImage(files[0]);
    const previous = getAllSettings()[key];
    const url = await saveImage(img, "site");
    setSetting(key, url);
    if (previous && previous !== url) await deleteUploadedImage(previous); // solo toca /uploads/

    return NextResponse.json({ url });
  } catch (e) {
    return errorResponse(e);
  }
}
