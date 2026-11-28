import type { Metadata } from "next";
import { Cormorant_Garamond, Work_Sans } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

// La web lee propiedades, ajustes y reseñas de la base de datos y la CSP lleva
// un nonce por petición: nada de congelar páginas en el build.
export const dynamic = "force-dynamic";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: "Balora Home | Inmobiliaria Boutique en Sant Cugat del Vallès",
  description:
    "Balora Home es una inmobiliaria boutique en Sant Cugat del Vallès. Acompañamiento integral, jurídico y estratégico en la compraventa de tu vivienda.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${cormorant.variable} ${workSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
