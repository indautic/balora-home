import fs from "node:fs/promises";
import path from "node:path";
import { IMAGE_TYPES, resolveInUploads } from "@/lib/upload-path";

// Las fotos subidas viven en $BALORA_DATA_DIR/uploads (fuera de public/, porque
// Next no sirve archivos añadidos a public/ después de compilar).
export const dynamic = "force-dynamic";

const NOT_FOUND = () => new Response("No encontrado", { status: 404 });

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ ruta: string[] }> }
) {
  const { ruta } = await params;

  const last = ruta[ruta.length - 1] ?? "";
  const ext = path.extname(last).slice(1).toLowerCase();
  const contentType = IMAGE_TYPES[ext];
  if (!contentType) return NOT_FOUND();

  const file = await resolveInUploads(ruta);
  if (!file) return NOT_FOUND();

  try {
    const stat = await fs.stat(file);
    if (!stat.isFile()) return NOT_FOUND();
    const data = await fs.readFile(file);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(data.length),
        "X-Content-Type-Options": "nosniff",
        // Los nombres son UUID: un archivo nunca cambia de contenido.
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return NOT_FOUND();
  }
}
