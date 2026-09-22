"use client";

import { motion } from "motion/react";

const steps = [
  {
    n: "01",
    title: "Diagnóstico e Informe de Valoración",
    text: "Analizamos la vivienda, la documentación, sus necesidades y los posibles riesgos. Entregable: Informe de Valoración de Mercado con recomendación estratégica de precio.",
  },
  {
    n: "02",
    title: "Estrategia Personalizada",
    text: "Reunión para definir metodología y comprender la situación patrimonial. Identificación de expectativas, diseño de plan de marketing exclusivo y formalización del contrato.",
  },
  {
    n: "03",
    title: "Preparación y Lanzamiento",
    text: "Auditoría documental y anticipación de riesgos jurídicos. Preparación física de la vivienda, calendario de fotografía y vídeo, y coordinación de material audiovisual de alto nivel.",
  },
  {
    n: "04",
    title: "Comercialización y Seguimiento",
    text: "Publicación con máxima visibilidad, gestión activa de visitas y cualificación de compradores. Comunicación semanal de feedback y reporte mensual de la estrategia.",
  },
  {
    n: "05",
    title: "Negociación y Cierre",
    text: "Defensa del precio, solvencia comprobada, blindaje jurídico y gestión integral de arras, notaría, registro y financiación. Acompañamiento total hasta la firma y entrega de llaves.",
  },
];

export default function MetodoSteps() {
  return (
    <ol className="relative space-y-10">
      <div
        aria-hidden
        className="absolute bottom-10 left-[1.1rem] top-10 hidden w-px bg-gradient-to-b from-brand-gold/40 via-brand-tan/30 to-transparent sm:block"
      />
      {steps.map((s, i) => (
        <motion.li
          key={s.n}
          className="relative flex flex-col gap-4 border-b border-brand-tan/25 pb-10 last:border-none sm:flex-row sm:gap-8"
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="relative z-10 font-serif-display text-4xl text-brand-gold sm:w-20 sm:bg-brand-cream-soft">
            {s.n}
          </span>
          <div>
            <h3 className="font-serif-display text-2xl text-brand-dark">
              {s.title}
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-brown/90">
              {s.text}
            </p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
