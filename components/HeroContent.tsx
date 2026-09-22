"use client";

import { motion } from "motion/react";
import { buildWhatsAppUrl, VALORACION_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import Logo from "@/components/Logo";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function HeroContent({ heroImage }: { heroImage: string }) {
  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-dark"
    >
      <motion.div
        className="absolute inset-0 bg-cover bg-center opacity-70"
        style={{ backgroundImage: `url('${heroImage}')` }}
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 8, ease: "easeOut" }}
      />
      {/* Spotlight: darkest right behind the text column, fading out toward
          the edges — keeps the headline legible without flattening the
          whole photo the way a uniform tint does. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 60% at 50% 48%, rgba(43,28,18,0.82) 0%, rgba(43,28,18,0.55) 40%, rgba(43,28,18,0.22) 70%, rgba(43,28,18,0.05) 100%)",
        }}
      />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-brand-dark" />

      <motion.div
        className="relative z-10 mx-auto max-w-3xl px-6 text-center"
        variants={container}
        initial="hidden"
        animate="visible"
      >
        <motion.p
          variants={item}
          className="mb-5 text-center text-xs uppercase tracking-[0.35em] text-brand-gold"
        >
          Inmobiliaria boutique · Sant Cugat del Vallès
        </motion.p>
        <motion.h1
          variants={item}
          className="flex justify-center drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
        >
          <Logo variant="light" className="h-14 sm:h-20 md:h-24" />
        </motion.h1>
        <motion.p
          variants={item}
          className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed text-brand-cream/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.4)] sm:whitespace-nowrap sm:text-lg"
        >
          Decisiones inmobiliarias racionales, con confianza y tranquilidad.
        </motion.p>
        <motion.div
          variants={item}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <a
            href={buildWhatsAppUrl(VALORACION_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative overflow-hidden rounded-full bg-brand-gold px-8 py-3 text-sm uppercase tracking-wider text-brand-dark transition"
          >
            <span className="relative z-10">Solicitar valoración gratuita</span>
            <span className="absolute inset-0 -translate-x-full bg-brand-cream transition-transform duration-300 group-hover:translate-x-0" />
          </a>
          <a
            href="#propiedades"
            className="rounded-full border border-brand-cream/40 px-8 py-3 text-sm uppercase tracking-wider text-brand-cream transition hover:border-brand-gold hover:text-brand-gold"
          >
            Ver propiedades
          </a>
        </motion.div>
      </motion.div>

      <motion.a
        href="#manifiesto"
        aria-label="Bajar"
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-brand-cream/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{
          opacity: { delay: 1.2, duration: 0.6 },
          y: { delay: 1.2, duration: 1.8, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        ↓
      </motion.a>
    </section>
  );
}
