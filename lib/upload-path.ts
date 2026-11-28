import path from "node:path";
import fs from "node:fs/promises";
import { UPLOADS_DIR } from "@/lib/paths";

export const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

/** Un segmento válido: sin "..", sin separadores, sin bytes nulos, sin ocultos. */
function validSegment(s: string): boolean {
  return (
    s.length > 0 &&
    s.length <= 200 &&
    !s.includes("/") &&
    !s.includes("\\") &&
    !s.includes("\0") &&
    !s.startsWith(".")
  );
}

/**
 * Convierte segmentos de ruta en una ruta real dentro de UPLOADS_DIR, o null si:
 * algún segmento es sospechoso, la ruta sale de la carpeta, o (tras resolver
 * enlaces simbólicos) el destino real queda fuera de ella.
 * El archivo/carpeta debe existir.
 */
export async function resolveInUploads(segments: string[]): Promise<string | null> {
  if (segments.length === 0 || !segments.every(validSegment)) return null;
  const root = path.resolve(UPLOADS_DIR);
  const lexical = path.resolve(root, ...segments);
  if (!lexical.startsWith(root + path.sep)) return null;
  try {
    const realRoot = await fs.realpath(root);
    const real = await fs.realpath(lexical);
    if (!real.startsWith(realRoot + path.sep)) return null;
    return real;
  } catch {
    return null;
  }
}
