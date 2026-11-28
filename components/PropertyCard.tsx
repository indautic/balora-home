import Image from "next/image";
import Link from "next/link";
import type { PublicProperty } from "@/lib/properties";
import { buildWhatsAppUrl, propertyWhatsAppMessage } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export default function PropertyCard({ property: p }: { property: PublicProperty }) {
  const detailHref = `/propiedades/${p.id}`;
  const whatsappHref = buildWhatsAppUrl(propertyWhatsAppMessage(p.title, p.location));

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-sm border border-brand-tan/30 bg-white/60 transition duration-300 hover:-translate-y-1.5 hover:border-brand-gold hover:shadow-xl">
      <Link
        href={detailHref}
        className="relative block h-56 w-full overflow-hidden bg-brand-tan/20"
      >
        {p.coverPhoto ? (
          <Image
            src={p.coverPhoto}
            alt={p.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-serif-display text-lg text-brand-brown/40">
            Balora Home
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-brand-dark/80 px-5 py-2.5">
          <span className="text-xs uppercase tracking-wider text-brand-gold">
            {p.tag ?? "En venta"}
          </span>
          <span className="text-xs text-brand-cream/70">{p.location}</span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <Link href={detailHref}>
          <h3 className="font-serif-display text-xl text-brand-dark transition hover:text-brand-brown">
            {p.title}
          </h3>
        </Link>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-serif-display text-2xl text-brand-brown">
            {p.price}
          </span>
          {p.priceBefore && (
            <span className="text-sm text-brand-brown/50 line-through">
              {p.priceBefore}
            </span>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-brown/75">
          {p.details.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div className="mt-6 flex flex-1 items-end gap-2">
          <Link
            href={detailHref}
            className="inline-flex items-center gap-1 rounded-full border border-brand-tan/40 px-3.5 py-1.5 text-xs uppercase tracking-wider text-brand-brown transition hover:border-brand-gold hover:text-brand-gold"
          >
            Ver detalles
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-white transition hover:brightness-95"
          >
            <WhatsAppIcon className="h-3 w-3" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
