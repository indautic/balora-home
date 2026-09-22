import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Oculta el indicador de rutas de Next.js en desarrollo (el círculo "N").
  // No afecta al hot-reload ni a los avisos de error de compilación.
  devIndicators: false,
};

export default nextConfig;
