import Reveal from "@/components/Reveal";
import SeamFade from "@/components/SeamFade";
import { buildWhatsAppUrl, CONTACTO_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import { EMAIL_CONTACTO } from "@/lib/contacto";
import WhatsAppIcon from "@/components/WhatsAppIcon";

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
            {EMAIL_CONTACTO && (
              <ContactRow label="Email">
                <a href={`mailto:${EMAIL_CONTACTO}`} className="hover:text-brand-gold">
                  {EMAIL_CONTACTO}
                </a>
              </ContactRow>
            )}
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
        </Reveal>

        <Reveal delay={0.1}>
          <div className="h-80 w-full overflow-hidden rounded-sm border border-brand-tan/30 grayscale transition-all duration-500 hover:grayscale-0 md:h-full md:min-h-[26rem]">
            <iframe
              title="Ubicación de Balora Home en Sant Cugat del Vallès"
              src="https://maps.google.com/maps?q=Carrer%20Orient%2084%2C%20Sant%20Cugat%20del%20Vall%C3%A8s&z=15&output=embed"
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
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
