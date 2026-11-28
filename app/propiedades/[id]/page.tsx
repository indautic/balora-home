import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyGallery from "@/components/PropertyGallery";
import VideoEmbed from "@/components/VideoEmbed";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import Reveal from "@/components/Reveal";
import { getPublicProperty, getPublishedProperties } from "@/lib/properties";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { buildWhatsAppUrl, propertyWhatsAppMessage } from "@/lib/whatsapp";

// Property data can change any time from the admin app's API — never serve
// a stale cached snapshot of a listing (price, availability, photos).
export const dynamic = "force-dynamic";

async function loadProperty(id: string) {
  return getPublicProperty(id);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const property = await loadProperty(id);
  if (!property) return { title: "Propiedad no encontrada | Balora Home" };

  const title = `${property.title} — ${property.location} | Balora Home`;
  const description = `${property.title} en ${property.location}. ${property.price}. ${property.details.join(", ")}.`;

  return {
    title,
    description,
    // Vista previa al compartir (WhatsApp, etc.): foto de portada de la ficha.
    // Las URL de imagen necesitan dominio absoluto, así que solo hay imagen con SITE_URL.
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: SITE_NAME,
      title,
      description,
      ...(SITE_URL ? { url: `${SITE_URL}/propiedades/${property.id}` } : {}),
      ...(SITE_URL && property.coverPhoto
        ? { images: [{ url: `${SITE_URL}${property.coverPhoto}`, alt: property.title }] }
        : {}),
    },
    twitter: {
      card: SITE_URL && property.coverPhoto ? "summary_large_image" : "summary",
      title,
      description,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await loadProperty(id);
  if (!property) notFound();

  const whatsappHref = buildWhatsAppUrl(
    propertyWhatsAppMessage(property.title, property.location)
  );

  const others = getPublishedProperties()
    .filter((p) => p.id !== property.id)
    .slice(0, 3);

  return (
    <>
      <Navbar />
      <main className="bg-brand-cream px-6 pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/#propiedades"
            className="mb-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-brand-tan transition hover:text-brand-gold"
          >
            ← Volver a propiedades
          </Link>

          <div className="grid gap-12 lg:grid-cols-5">
            <Reveal className="lg:col-span-3">
              <PropertyGallery photos={property.photos} title={property.title} />

              {property.videoUrl && (
                <div className="mt-8">
                  <p className="mb-3 text-xs uppercase tracking-[0.3em] text-brand-tan">
                    Vídeo
                  </p>
                  <VideoEmbed url={property.videoUrl} />
                </div>
              )}
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-brand-gold">
                  {property.tag ?? "En venta"}
                </span>
                <span className="text-xs uppercase tracking-wider text-brand-tan">
                  {property.location}
                </span>
              </div>

              <h1 className="font-serif-display mt-3 text-3xl text-brand-dark sm:text-4xl">
                {property.title}
              </h1>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="font-serif-display text-3xl text-brand-brown">
                  {property.price}
                </span>
                {property.priceBefore && (
                  <span className="text-base text-brand-brown/50 line-through">
                    {property.priceBefore}
                  </span>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {property.details.map((d) => (
                  <span
                    key={d}
                    className="rounded-full border border-brand-tan/40 px-4 py-1.5 text-sm text-brand-brown"
                  >
                    {d}
                  </span>
                ))}
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-medium uppercase tracking-wider text-white transition hover:brightness-95"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Preguntar por esta propiedad
              </a>

              <p className="mt-4 text-sm leading-relaxed text-brand-brown/80">
                ¿Quieres verla en persona o tienes dudas? Escríbenos y te
                respondemos personalmente — sin formularios ni esperas.
              </p>

              <dl className="mt-8 space-y-3 border-t border-brand-tan/25 pt-6 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-brand-tan">Ubicación</dt>
                  <dd className="text-right text-brand-brown">
                    {property.location}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-brand-tan">Referencia</dt>
                  <dd className="text-right text-brand-brown">
                    {property.id.slice(0, 8).toUpperCase()}
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>

          {others.length > 0 && (
            <div className="mt-24">
              <h2 className="font-serif-display text-2xl text-brand-dark sm:text-3xl">
                Otras propiedades
              </h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-3">
                {others.map((o) => (
                  <Link
                    key={o.id}
                    href={`/propiedades/${o.id}`}
                    className="group rounded-sm border border-brand-tan/30 bg-white/50 p-5 transition hover:border-brand-gold hover:shadow-lg"
                  >
                    <p className="text-xs uppercase tracking-wider text-brand-tan">
                      {o.location}
                    </p>
                    <h3 className="font-serif-display mt-1 text-lg text-brand-dark transition group-hover:text-brand-brown">
                      {o.title}
                    </h3>
                    <p className="mt-2 font-serif-display text-xl text-brand-brown">
                      {o.price}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
