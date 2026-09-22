import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { deleteReview, updateReview } from "@/lib/reviews";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const formData = await request.formData();

  updateReview(id, {
    author: String(formData.get("author") ?? ""),
    quote: String(formData.get("quote") ?? ""),
    context: String(formData.get("context") ?? "") || undefined,
    published: formData.get("published") === "on",
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  deleteReview(id);
  return NextResponse.json({ ok: true });
}
