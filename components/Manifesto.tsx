import { getSetting, SETTINGS_KEYS } from "@/lib/settings";
import Reveal, { RevealStagger, RevealItem } from "@/components/Reveal";
import SeamFade from "@/components/SeamFade";
import ReadMore from "@/components/ReadMore";

export default function Manifesto() {
  const manifestoImage = getSetting(SETTINGS_KEYS.manifestoImage);

  return (
    <section id="manifiesto" className="relative bg-brand-cream py-24 sm:py-32">
      <SeamFade />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-2 md:items-center">
        <Reveal className="relative">
          <div className="absolute -inset-3 -z-10 hidden rounded-sm border border-brand-gold/40 sm:block" />
          <div
            className="h-80 w-full rounded-sm bg-cover bg-center shadow-xl shadow-brand-dark/10 md:h-[28rem]"
            style={{ backgroundImage: `url('${manifestoImage}')` }}
          />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-brand-tan">
            El Manifiesto Balora
          </p>
          <h2 className="font-serif-display text-4xl text-brand-dark sm:text-5xl">
            El sector inmobiliario puede hacerse de otra manera.
          </h2>

          <div className="mt-6 text-brand-brown/90 leading-relaxed">
            <ReadMore
              summary={
                <blockquote className="relative pl-8">
                  <span
                    aria-hidden
                    className="font-serif-display absolute -left-1 -top-6 text-7xl text-brand-gold/30"
                  >
                    &ldquo;
                  </span>
                  <p className="border-l-2 border-brand-gold pl-6 font-serif-display text-xl italic text-brand-dark">
                    No creemos en las fórmulas estándar. Creemos en
                    escuchar, comprender y diseñar un plan adaptado a cada
                    cliente y a cada vivienda.
                  </p>
                </blockquote>
              }
            >
              <div className="space-y-4">
                <p>
                  Durante años hemos visto cómo la compraventa de una
                  vivienda se convertía en un proceso frío, impersonal y
                  centrado únicamente en cerrar operaciones.
                </p>
                <p>
                  Sin embargo, para quien vende o compra un hogar, nunca se
                  trata solo de una transacción. Detrás de cada vivienda hay
                  una historia: decisiones importantes, nuevos comienzos,
                  despedidas, ilusiones y proyectos de vida.
                </p>
              </div>
            </ReadMore>
          </div>
        </Reveal>
      </div>

      <div className="mx-auto mt-20 max-w-4xl px-6 text-center sm:mt-28">
        <RevealStagger className="grid gap-10 sm:grid-cols-2">
          <RevealItem className="group rounded-sm border border-brand-tan/30 bg-white/40 p-8 transition duration-300 hover:-translate-y-1 hover:border-brand-gold hover:bg-white/70 hover:shadow-lg">
            <h3 className="font-serif-display text-2xl text-brand-dark">Valor</h3>
            <p className="mt-3 text-sm leading-relaxed text-brand-brown/90">
              El patrimonio que cada cliente nos confía, pero también el
              valor de las personas, de sus decisiones y de las historias que
              hay detrás de cada hogar.
            </p>
          </RevealItem>
          <RevealItem className="group rounded-sm border border-brand-tan/30 bg-white/40 p-8 transition duration-300 hover:-translate-y-1 hover:border-brand-gold hover:bg-white/70 hover:shadow-lg">
            <h3 className="font-serif-display text-2xl text-brand-dark">Equilibrio</h3>
            <p className="mt-3 text-sm leading-relaxed text-brand-brown/90">
              Nuestra manera de trabajar: analizar con objetividad, escuchar
              antes de actuar y buscar la mejor solución sin prisas ni
              decisiones impulsivas.
            </p>
          </RevealItem>
        </RevealStagger>
        <Reveal delay={0.15}>
          <p className="mt-10 text-center font-serif-display text-2xl text-brand-dark">
            Conocimiento + Estrategia + Confianza.
          </p>
          <p className="mt-1 text-center text-sm text-brand-brown/80">
            Porque una vivienda tiene un valor, pero son las personas quienes
            le dan sentido.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
