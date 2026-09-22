import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { createReview, getAllReviews } from "@/lib/reviews";

export async function GET(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  return NextResponse.json(getAllReviews());
}

export async function POST(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const formData = await request.formData();
  const id = createReview({
    author: String(formData.get("author") ?? ""),
    quote: String(formData.get("quote") ?? ""),
    context: String(formData.get("context") ?? "") || undefined,
  });

  return NextResponse.json({ id }, { status: 201 });
}
