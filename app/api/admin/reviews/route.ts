import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { createReview, getAllReviews } from "@/lib/reviews";
import { errorResponse, readForm, text } from "@/lib/validate";

export async function GET(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  return NextResponse.json(getAllReviews());
}

export async function POST(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  try {
    const form = await readForm(request);
    const id = createReview({
      author: text(form, "author", "Autor", { required: true, max: 100 }),
      quote: text(form, "quote", "Reseña", { required: true, max: 1000 }),
      context: text(form, "context", "Contexto", { max: 200 }) || undefined,
    });
    return NextResponse.json({ id }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
