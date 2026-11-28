import { NextResponse, type NextRequest } from "next/server";
import { isInternalRequest } from "@/lib/internal-request";

/**
 * 1) /api/admin/**: solo para el panel, desde dentro de la propia máquina.
 *    Si la petición pasa por Cloudflare (cf-connecting-ip / cf-ray) o el Host
 *    no es el del bucle local → 404 (no se revela que la ruta existe).
 * 2) Resto de páginas: Content-Security-Policy con nonce por petición.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/api/admin" || pathname.startsWith("/api/admin/")) {
    if (!isInternalRequest(request.headers)) {
      return new NextResponse(null, { status: 404 });
    }
    return NextResponse.next();
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  // Solo lo que la web usa: sus propios scripts (con nonce), fuentes de next/font
  // (se autoalojan en build), fotos propias, iframes de YouTube/Vimeo/Google Maps.
  // style-src admite 'unsafe-inline' porque React/motion escriben atributos style.
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://images.unsplash.com",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.google.com https://maps.google.com",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    // La API interna se comprueba SIEMPRE (sin excepciones por cabeceras de prefetch).
    "/api/admin/:path*",
    {
      source: "/((?!api|uploads|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
