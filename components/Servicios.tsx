import Reveal, { RevealStagger, RevealItem } from "@/components/Reveal";

const servicios = [
  {
    title: "Compraventa",
    text: "Asesoramiento y gestión. Acompañamiento integral en todas las fases del proceso de intermediación para la venta de inmuebles.",
    icon: (
      <path d="M14 8l-8 8M8 8h4v4M4 14l6 6 12-12-6-6-12 12z" />
    ),
  },
  {
    title: "Búsqueda",
    text: "Representación del comprador. Análisis de viabilidad, negociación, supervisión del proceso y adquisición de inmuebles (Personal Shopper).",
    icon: <path d="M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.35-4.35" />,
  },
  {
    title: "Asesoramiento Jurídico",
    text: "Especialización en derecho inmobiliario y mercantil para garantizar la máxima seguridad en cada operación.",
    icon: (
      <path d="M12 3v18M5 7l-3 6a3 3 0 006 0l-3-6zM19 7l-3 6a3 3 0 006 0l-3-6zM5 7h14M9 21h6" />
    ),
  },
  {
    title: "Gestión Documental",
    text: "Cédulas de habitabilidad, certificados, regularización catastral/registral, declaraciones de obra nueva, división horizontal y segregaciones.",
    icon: (
      <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
    ),
  },
  {
    title: "Consultoría Patrimonial",
    text: "Planificación, estructuración y optimización en inversiones inmobiliarias.",
    icon: <path d="M4 21V9l8-6 8 6v12M9 21v-6h6v6" />,
  },
];

const equipo = [
  { title: "Asesoramiento jurídico", text: "Seguridad legal y resolución de incidencias documentales/urbanísticas." },
  { title: "Arquitectos y técnicos", text: "Regularizaciones, certificados, cédulas, divisiones, mediciones y proyectos." },
  { title: "Constructores y reformas", text: "Asesoramiento para mejorar el valor antes de la venta o proyectos post-compra." },
  { title: "Brókers financieros", text: "Estudio de financiación personalizado y asesoramiento durante la operación." },
  { title: "Marketing inmobiliario", text: "Fotografía, vídeo, tour virtual, planos, home staging y estrategia de difusión." },
];

export default function Servicios() {
  return (
    <section id="servicios" className="bg-brand-cream py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-brand-tan">
            Nuestros servicios
          </p>
          <h2 className="font-serif-display max-w-2xl text-4xl text-brand-dark sm:text-5xl">
            Un asesoramiento 360º para tu patrimonio.
          </h2>
        </Reveal>

        <RevealStagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {servicios.map((s) => (
            <RevealItem
              key={s.title}
              className="group rounded-sm border border-brand-tan/30 bg-white/50 p-8 transition duration-300 hover:-translate-y-1 hover:border-brand-gold hover:bg-white/80 hover:shadow-lg"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-8 w-8 text-brand-tan transition group-hover:text-brand-gold"
              >
                {s.icon}
              </svg>
              <h3 className="mt-4 font-serif-display text-xl text-brand-dark">
                {s.title}
              </h3>
              <p className="mt-3 text-left text-sm leading-relaxed text-brand-brown/90">
                {s.text}
              </p>
            </RevealItem>
          ))}
        </RevealStagger>

        <Reveal delay={0.1} className="mt-24 rounded-sm bg-brand-dark px-8 py-14 text-brand-cream sm:px-14">
          <div className="mb-10 max-w-2xl">
            <h3 className="font-serif-display text-3xl text-brand-cream">
              Un equipo a tu disposición
            </h3>
            <p className="mt-3 text-left text-sm text-brand-cream/75">
              Tú tomas las decisiones; nosotros coordinamos al resto. Un único
              interlocutor para todo el proceso.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {equipo.map((e) => (
              <div key={e.title} className="group">
                <h4 className="text-sm uppercase tracking-wide text-brand-gold">
                  {e.title}
                </h4>
                <span className="mt-2 block h-px w-8 bg-brand-cream/20 transition-all duration-300 group-hover:w-14 group-hover:bg-brand-gold" />
                <p className="mt-3 text-left text-sm leading-relaxed text-brand-cream/70">
                  {e.text}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
