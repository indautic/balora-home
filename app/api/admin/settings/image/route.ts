import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { setSetting } from "@/lib/settings";
import { saveUploadedImage } from "@/lib/upload";

export async function POST(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const formData = await request.formData();
  const key = String(formData.get("key") ?? "");
  const file = formData.get("image") as File | null;
  if (!key || !file || file.size === 0) {
    return NextResponse.json({ error: "Falta key o image." }, { status: 400 });
  }

  const url = await saveUploadedImage(file, "site");
  setSetting(key, url);

  return NextResponse.json({ url });
}
