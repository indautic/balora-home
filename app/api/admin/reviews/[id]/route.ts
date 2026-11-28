import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { deleteReview, getReview, updateReview } from "@/lib/reviews";
import {
  bool,
  errorResponse,
  notFoundResponse,
  readForm,
  text,
  validId,
} from "@/lib/validate";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Ctx) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const { id } = await params;
    if (!validId(id) || !getReview(id)) return notFoundResponse("Reseña no encontrada.");

    const form = await readForm(request);
    updateReview(id, {
      author: text(form, "author", "Autor", { required: true, max: 100 }),
      quote: text(form, "quote", "Reseña", { required: true, max: 1000 }),
      context: text(form, "context", "Contexto", { max: 200 }) || undefined,
      published: bool(form, "published", "Publicada"),
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  if (!validId(id) || !getReview(id)) return notFoundResponse("Reseña no encontrada.");

  deleteReview(id);
  return NextResponse.json({ ok: true });
}
