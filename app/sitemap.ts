import type { MetadataRoute } from "next";
import { getPublishedProperties } from "@/lib/properties";
import { SITE_URL } from "@/lib/site";

// Las fichas publicadas cambian desde el panel: nunca congelar en build.
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  // Sin dominio no hay URLs absolutas válidas: sitemap vacío hasta definir SITE_URL.
  if (!SITE_URL) return [];
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/aviso-legal` },
    ...getPublishedProperties().map((p) => ({
      url: `${SITE_URL}/propiedades/${p.id}`,
    })),
  ];
}
