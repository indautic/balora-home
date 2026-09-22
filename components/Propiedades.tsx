import { getPublishedProperties } from "@/lib/properties";
import { inferPropertyType } from "@/lib/property-type";
import Reveal from "@/components/Reveal";
import PropiedadesGrid from "@/components/PropiedadesGrid";

export default function Propiedades() {
  const properties = getPublishedProperties().map((p) => ({
    ...p,
    type: inferPropertyType(p.title, p.tag),
  }));

  return (
    <section id="propiedades" className="bg-brand-cream-soft py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-brand-tan">
            Propiedades
          </p>
          <h2 className="font-serif-display text-3xl text-brand-dark sm:text-4xl lg:whitespace-nowrap lg:text-5xl">
            Una cartera limitada, elegida con criterio.
          </h2>
        </Reveal>

        {properties.length === 0 ? (
          <p className="mt-14 rounded-sm border border-dashed border-brand-tan/40 p-10 text-center text-brand-brown/60">
            Muy pronto publicaremos aquí nuestra selección de propiedades.
          </p>
        ) : (
          <PropiedadesGrid properties={properties} />
        )}
      </div>
    </section>
  );
}
