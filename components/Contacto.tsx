"use client";

import { motion } from "motion/react";
import Reveal from "@/components/Reveal";
import SeamFade from "@/components/SeamFade";
import { buildWhatsAppUrl, CONTACTO_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/WhatsAppIcon";

function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const form = e.currentTarget;
  const data = new FormData(form);
  const name = String(data.get("name") ?? "");
  const email = String(data.get("email") ?? "");
  const message = String(data.get("message") ?? "");

  const subject = encodeURIComponent(`Contacto web — ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
  window.location.href = `mailto:info@balorahome.com?subject=${subject}&body=${body}`;
}

const inputClass =
  "w-full rounded-sm border border-brand-tan/40 bg-white px-4 py-2.5 outline-none transition focus:border-brand-gold focus:shadow-[0_0_0_3px_rgba(201,168,117,0.15)]";

export default function Contacto() {
  return (
    <section id="contacto" className="relative bg-brand-cream py-24 sm:py-32">
      <SeamFade />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-2">
        <Reveal>
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-brand-tan">
            Hablemos
          </p>
          <h2 className="font-serif-display max-w-lg text-4xl text-brand-dark sm:text-5xl">
            Contacta con nosotros.
          </h2>
          <p className="mt-6 max-w-md text-brand-brown/85">
            Escríbenos para agendar una reunión o solicitar tu Informe de
            Valoración de Mercado gratuito.
          </p>

          <a
            href={buildWhatsAppUrl(CONTACTO_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-medium uppercase tracking-wider text-white transition hover:brightness-95"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Escríbenos por WhatsApp
          </a>

          <dl className="mt-10 space-y-4 text-sm">
            <ContactRow label="Dirección">
              Carrer Orient 84, Sant Cugat del Vallès, 08172
            </ContactRow>
            <ContactRow label="Email">
              <a href="mailto:info@balorahome.com" className="hover:text-brand-gold">
                info@balorahome.com
              </a>
            </ContactRow>
            <ContactRow label="Teléfono">
              <a href="tel:+34648495983" className="hover:text-brand-gold">
                648 495 983
              </a>
            </ContactRow>
            <ContactRow label="Instagram">
              <a
                href="https://www.instagram.com/balorahome"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand-gold"
              >
                @balorahome
              </a>
            </ContactRow>
          </dl>

          <div className="mt-8 h-56 w-full overflow-hidden rounded-sm border border-brand-tan/30 grayscale transition-all duration-500 hover:grayscale-0">
            <iframe
              title="Ubicación de Balora Home en Sant Cugat del Vallès"
              src="https://maps.google.com/maps?q=Carrer%20Orient%2084%2C%20Sant%20Cugat%20del%20Vall%C3%A8s&z=15&output=embed"
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <motion.form
            onSubmit={handleSubmit}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3 }}
            className="space-y-4 self-start rounded-sm border border-brand-tan/30 bg-white/60 p-8 shadow-sm"
          >
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-brand-brown/70">
                Nombre
              </label>
              <input name="name" required className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-brand-brown/70">
                Email
              </label>
              <input type="email" name="email" required className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wider text-brand-brown/70">
                Mensaje
              </label>
              <textarea name="message" rows={4} required className={inputClass} />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-brand-dark px-6 py-3 text-sm uppercase tracking-wider text-brand-cream transition hover:bg-brand-brown"
            >
              Enviar mensaje
            </button>
            <p className="text-center text-xs text-brand-brown/50">
              También puedes escribirnos directamente a{" "}
              <a href="mailto:info@balorahome.com" className="underline">
                info@balorahome.com
              </a>
              .
            </p>
          </motion.form>
        </Reveal>
      </div>
    </section>
  );
}

function ContactRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 border-b border-brand-tan/20 pb-4">
      <dt className="w-24 shrink-0 uppercase tracking-wider text-brand-tan">
        {label}
      </dt>
      <dd className="text-brand-brown">{children}</dd>
    </div>
  );
}
