import { randomUUID } from "node:crypto";
import path from "node:path";
import fs from "node:fs/promises";
import { UPLOADS_DIR } from "@/lib/paths";
import { resolveInUploads } from "@/lib/upload-path";

export const MAX_BYTES = 10 * 1024 * 1024; // 10 MB por foto
export const MAX_FILES_PER_REQUEST = 10; // la VM tiene poca RAM: los multipart se cargan en memoria

export class UploadError extends Error {}

export type ImageExt = "jpg" | "png" | "webp" | "avif";
export type PreparedImage = { buffer: Buffer; ext: ImageExt };

/** Detecta el formato real por los bytes mágicos (nunca por file.type ni por el nombre). */
export function detectImageType(b: Buffer): ImageExt | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (
    b.length >= 8 &&
    b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return "png";
  }
  if (
    b.length >= 12 &&
    b.subarray(0, 4).toString("latin1") === "RIFF" &&
    b.subarray(8, 12).toString("latin1") === "WEBP"
  ) {
    return "webp";
  }
  if (b.length >= 12 && b.subarray(4, 8).toString("latin1") === "ftyp") {
    const brand = b.subarray(8, 12).toString("latin1");
    if (brand === "avif" || brand === "avis") return "avif";
  }
  return null;
}

/** Valida un archivo (tamaño + bytes mágicos) y lo deja en memoria listo para guardar. */
export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!file || file.size === 0) {
    throw new UploadError("No se ha recibido ningún archivo.");
  }
  if (file.size > MAX_BYTES) {
    throw new UploadError("Una imagen supera el tamaño máximo permitido (10 MB).");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length > MAX_BYTES) {
    throw new UploadError("Una imagen supera el tamaño máximo permitido (10 MB).");
  }
  const ext = detectImageType(buffer);
  if (!ext) {
    throw new UploadError(
      "Formato no soportado: el archivo no es una imagen JPG, PNG, WEBP o AVIF válida."
    );
  }
  return { buffer, ext };
}

/** Valida todas las imágenes antes de guardar ninguna (todo o nada). */
export async function prepareImages(files: File[]): Promise<PreparedImage[]> {
  if (files.length > MAX_FILES_PER_REQUEST) {
    throw new UploadError(`Máximo ${MAX_FILES_PER_REQUEST} fotos por envío.`);
  }
  const out: PreparedImage[] = [];
  for (const f of files) out.push(await prepareImage(f));
  return out;
}

const SUBDIR_SEGMENT = /^[A-Za-z0-9_-]{1,64}$/;

/** Guarda una imagen ya validada en uploads/<subdir>/<uuid>.<ext> y devuelve su URL pública. */
export async function saveImage(img: PreparedImage, subdir: string): Promise<string> {
  const parts = subdir.split("/");
  if (!parts.every((p) => SUBDIR_SEGMENT.test(p))) {
    throw new Error("Subcarpeta de subida no válida.");
  }
  const dir = path.join(UPLOADS_DIR, ...parts);
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });

  const filename = `${randomUUID()}.${img.ext}`;
  await fs.writeFile(path.join(/*turbopackIgnore: true*/ dir, filename), img.buffer, { mode: 0o600 });

  return `/uploads/${parts.join("/")}/${filename}`;
}

/** Borra una foto por su URL pública (/uploads/...). Nunca toca nada fuera de uploads/. */
export async function deleteUploadedImage(publicUrl: string): Promise<void> {
  if (!publicUrl.startsWith("/uploads/")) return; // never touch external URLs
  const segments = publicUrl.slice("/uploads/".length).split("/");
  const real = await resolveInUploads(segments);
  if (real) await fs.rm(real, { force: true });
}

/** Borra la carpeta de fotos de una propiedad (uploads/properties/<id>). */
export async function deletePropertyUploads(propertyId: string): Promise<void> {
  if (!SUBDIR_SEGMENT.test(propertyId)) return;
  const real = await resolveInUploads(["properties", propertyId]);
  if (real) await fs.rm(real, { recursive: true, force: true });
}
