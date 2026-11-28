import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Depende de SITE_URL (variable de entorno en ejecución): no congelar en build.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    ...(SITE_URL ? { sitemap: `${SITE_URL}/sitemap.xml` } : {}),
  };
}
