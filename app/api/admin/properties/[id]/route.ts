import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { parseDetails } from "@/lib/form-utils";
import { addPhoto, deleteProperty, getProperty, updateProperty } from "@/lib/properties";
import { saveUploadedImage } from "@/lib/upload";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const property = getProperty(id);
  if (!property) return NextResponse.json({ error: "No encontrada." }, { status: 404 });

  return NextResponse.json(property);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const formData = await request.formData();

  updateProperty(id, {
    title: String(formData.get("title") ?? ""),
    location: String(formData.get("location") ?? ""),
    price: String(formData.get("price") ?? ""),
    priceBefore: String(formData.get("priceBefore") ?? "") || undefined,
    tag: String(formData.get("tag") ?? "") || undefined,
    details: parseDetails(String(formData.get("details") ?? "")),
    href: String(formData.get("href") ?? ""),
    videoUrl: String(formData.get("videoUrl") ?? "") || undefined,
    published: formData.get("published") === "on",
  });

  const files = formData.getAll("photos") as File[];
  for (const file of files) {
    if (file && file.size > 0) {
      const url = await saveUploadedImage(file, `properties/${id}`);
      addPhoto(id, url);
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  deleteProperty(id);
  return NextResponse.json({ ok: true });
}
