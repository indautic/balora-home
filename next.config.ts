import type { NextConfig } from "next";

// Cabeceras de seguridad estáticas para toda la web pública.
// La Content-Security-Policy (con nonce por petición) se añade en proxy.ts.
const securityHeaders = [
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  // Oculta el indicador de rutas de Next.js en desarrollo (el círculo "N").
  // No afecta al hot-reload ni a los avisos de error de compilación.
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
