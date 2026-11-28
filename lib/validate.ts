import { NextResponse } from "next/server";
import { parseDetails } from "@/lib/form-utils";
import { MAX_BYTES, MAX_FILES_PER_REQUEST, UploadError } from "@/lib/upload";

/** Error de validación: se devuelve al cliente como 4xx con mensaje en castellano. */
export class ValidationError extends Error {
  constructor(
    message: string,
    public status = 400
  ) {
    super(message);
  }
}

export function errorResponse(e: unknown): NextResponse {
  if (e instanceof ValidationError) {
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
  if (e instanceof UploadError) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
  // Nunca se vuelca el detalle (podría contener datos personales).
  console.error("Error interno en la API:", e instanceof Error ? e.name : "desconocido");
  return NextResponse.json({ error: "Error interno del servidor." }, { status: 500 });
}

export const notFoundResponse = (msg = "No encontrado.") =>
  NextResponse.json({ error: msg }, { status: 404 });

// Margen para los campos de texto del multipart además de las fotos.
const MAX_BODY_BYTES = MAX_FILES_PER_REQUEST * MAX_BYTES + 1024 * 1024;

function checkBodySize(request: Request) {
  const len = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(len) && len > MAX_BODY_BYTES) {
    throw new ValidationError("La petición es demasiado grande.", 413);
  }
}

export async function readForm(request: Request): Promise<FormData> {
  checkBodySize(request);
  try {
    return await request.formData();
  } catch {
    throw new ValidationError("Formulario no válido.");
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  checkBodySize(request);
  try {
    const body = await request.json();
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      throw new Error();
    }
    return body as Record<string, unknown>;
  } catch {
    throw new ValidationError("El cuerpo de la petición no es un JSON válido.");
  }
}

export function text(
  form: FormData,
  name: string,
  label: string,
  opts: { required?: boolean; max: number }
): string {
  const raw = form.get(name);
  if (raw !== null && typeof raw !== "string") {
    throw new ValidationError(`El campo «${label}» no es válido.`);
  }
  const value = (raw ?? "").trim();
  if (opts.required && value === "") {
    throw new ValidationError(`El campo «${label}» es obligatorio.`);
  }
  if (value.length > opts.max) {
    throw new ValidationError(
      `El campo «${label}» no puede superar los ${opts.max} caracteres.`
    );
  }
  return value;
}

export function bool(form: FormData, name: string, label: string): boolean {
  const raw = form.get(name);
  if (raw === null) return false; // casilla sin marcar
  if (typeof raw !== "string") throw new ValidationError(`El campo «${label}» no es válido.`);
  const v = raw.trim().toLowerCase();
  if (["on", "true", "1"].includes(v)) return true;
  if (["off", "false", "0", ""].includes(v)) return false;
  throw new ValidationError(`El campo «${label}» debe ser verdadero o falso.`);
}

function httpUrl(value: string, label: string): string {
  if (value === "") return "";
  try {
    const u = new URL(value);
    if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error();
  } catch {
    throw new ValidationError(`El campo «${label}» debe ser una URL http(s) válida.`);
  }
  return value;
}

export function getImageFiles(form: FormData, name: string): File[] {
  const files: File[] = [];
  for (const entry of form.getAll(name)) {
    if (typeof entry === "string") {
      if (entry.trim() !== "") throw new ValidationError("Las fotos deben enviarse como archivos.");
      continue;
    }
    if (entry.size > 0) files.push(entry);
  }
  if (files.length > MAX_FILES_PER_REQUEST) {
    throw new ValidationError(`Máximo ${MAX_FILES_PER_REQUEST} fotos por envío.`);
  }
  return files;
}

export type PropertyInput = {
  title: string;
  location: string;
  price: string;
  priceBefore?: string;
  tag?: string;
  details: string[];
  idealistaUrl: string;
  videoUrl?: string;
  published: boolean;
};

export function parsePropertyForm(form: FormData): PropertyInput {
  const details = parseDetails(text(form, "details", "Características", { max: 1000 }));
  if (details.length > 20) {
    throw new ValidationError("Máximo 20 características.");
  }
  if (details.some((d) => d.length > 60)) {
    throw new ValidationError("Cada característica puede tener como máximo 60 caracteres.");
  }
  return {
    title: text(form, "title", "Título", { required: true, max: 150 }),
    location: text(form, "location", "Ubicación", { required: true, max: 120 }),
    price: text(form, "price", "Precio", { required: true, max: 60 }),
    priceBefore: text(form, "priceBefore", "Precio anterior", { max: 60 }) || undefined,
    tag: text(form, "tag", "Etiqueta", { max: 40 }) || undefined,
    details,
    idealistaUrl: httpUrl(
      text(form, "idealistaUrl", "Enlace interno", { max: 500 }),
      "Enlace interno"
    ),
    videoUrl:
      httpUrl(text(form, "videoUrl", "Vídeo", { max: 500 }), "Vídeo") || undefined,
    published: bool(form, "published", "Publicada"),
  };
}

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

export function validId(id: string): boolean {
  return ID_PATTERN.test(id);
}
