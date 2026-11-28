import Reveal, { RevealStagger, RevealItem } from "@/components/Reveal";
import SeamFade from "@/components/SeamFade";
import { getSetting, SETTINGS_KEYS } from "@/lib/settings";

const pillars = [
  {
    n: "01",
    title: "Dedicación Exclusiva",
    text: "Trabajamos con un número limitado de clientes para dedicar a cada operación el tiempo, el análisis y la implicación que merece.",
  },
  {
    n: "02",
    title: "Excelencia Profesional",
    text: "Combinamos estrategia, conocimiento del mercado y asesoramiento jurídico para proteger el valor de cada inmueble.",
  },
  {
    n: "03",
    title: "Atención Personalizada",
    text: "Ofrecemos un asesoramiento cercano donde cada estrategia se diseña específicamente para la persona y la vivienda que representamos.",
  },
];

export default function Concepto() {
  const conceptImage = getSetting(SETTINGS_KEYS.conceptImage);

  return (
    <section className="relative overflow-hidden bg-brand-dark py-24 text-brand-cream sm:py-32">
      <SeamFade />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-cover bg-center opacity-15 [mask-image:linear-gradient(to_left,black,transparent)] lg:block"
        style={{
          backgroundImage:
            `url('${conceptImage}')`,
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-brand-gold">
            ¿Quiénes somos? El concepto boutique
          </p>
          <h2 className="font-serif-display max-w-3xl text-4xl leading-tight sm:text-5xl">
            Priorizar la calidad sobre la cantidad.
          </h2>
        </Reveal>

        <RevealStagger className="mt-16 grid gap-10 border-t border-brand-cream/15 pt-12 sm:grid-cols-3">
          {pillars.map((p) => (
            <RevealItem key={p.title} className="group">
              <span className="font-serif-display text-3xl text-brand-gold/50 transition group-hover:text-brand-gold">
                {p.n}
              </span>
              <h3 className="mt-2 font-serif-display text-xl text-brand-gold">
                {p.title}
              </h3>
              <p className="mt-3 text-left text-sm leading-relaxed text-brand-cream/75">
                {p.text}
              </p>
            </RevealItem>
          ))}
        </RevealStagger>

        <Reveal delay={0.1}>
          <p className="mt-16 border-t border-brand-cream/15 pt-8 text-center text-sm font-semibold text-brand-cream/90 sm:whitespace-nowrap">
            No buscamos gestionar el mayor número de inmuebles. Buscamos
            representar cada uno de ellos con el máximo nivel de dedicación.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
