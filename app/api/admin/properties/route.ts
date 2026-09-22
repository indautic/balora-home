import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { parseDetails } from "@/lib/form-utils";
import { addPhoto, createProperty, getActiveProperties, getArchivedProperties } from "@/lib/properties";
import { saveUploadedImage } from "@/lib/upload";

export async function GET(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  return NextResponse.json({
    active: getActiveProperties(),
    archived: getArchivedProperties(),
  });
}

export async function POST(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const formData = await request.formData();

  const id = createProperty({
    title: String(formData.get("title") ?? ""),
    location: String(formData.get("location") ?? ""),
    price: String(formData.get("price") ?? ""),
    priceBefore: String(formData.get("priceBefore") ?? "") || undefined,
    tag: String(formData.get("tag") ?? "") || undefined,
    details: parseDetails(String(formData.get("details") ?? "")),
    href: String(formData.get("href") ?? ""),
    videoUrl: String(formData.get("videoUrl") ?? "") || undefined,
  });

  const files = formData.getAll("photos") as File[];
  for (const file of files) {
    if (file && file.size > 0) {
      const url = await saveUploadedImage(file, `properties/${id}`);
      addPhoto(id, url);
    }
  }

  return NextResponse.json({ id }, { status: 201 });
}
