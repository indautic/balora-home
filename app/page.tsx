import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Manifesto from "@/components/Manifesto";
import Concepto from "@/components/Concepto";
import Metodo from "@/components/Metodo";
import Servicios from "@/components/Servicios";
import Propiedades from "@/components/Propiedades";
import Resenas from "@/components/Resenas";
import Contacto from "@/components/Contacto";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { EMAIL_CONTACTO } from "@/lib/contacto";
import { SITE_URL } from "@/lib/site";

// Datos estructurados (schema.org). Solo hechos que ya están en la web:
// nada de valoraciones, cifras ni reseñas inventadas.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: "Balora Home",
  description:
    "Inmobiliaria boutique en Sant Cugat del Vallès. Acompañamiento integral, jurídico y estratégico en la compraventa de tu vivienda.",
  telephone: "+34648495983",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Carrer Orient 84",
    postalCode: "08172",
    addressLocality: "Sant Cugat del Vallès",
    addressRegion: "Barcelona",
    addressCountry: "ES",
  },
  sameAs: ["https://www.instagram.com/balorahome"],
  ...(SITE_URL ? { url: SITE_URL, logo: `${SITE_URL}/logo/balora-home-logo.png` } : {}),
  ...(EMAIL_CONTACTO ? { email: EMAIL_CONTACTO } : {}),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      <Hero />
      <Manifesto />
      <Concepto />
      <Metodo />
      <Servicios />
      <Propiedades />
      <Resenas />
      <Contacto />
      <Footer />
      <ScrollToTop />
    </>
  );
}
