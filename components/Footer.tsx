import SeamFade from "@/components/SeamFade";
import Logo from "@/components/Logo";
import { EMAIL_CONTACTO } from "@/lib/contacto";

const links = [
  { href: "#manifiesto", label: "Nosotros" },
  { href: "#metodo", label: "Método" },
  { href: "#servicios", label: "Servicios" },
  { href: "#propiedades", label: "Propiedades" },
  { href: "#contacto", label: "Contacto" },
];

export default function Footer() {
  return (
    <footer className="relative bg-brand-dark pt-16 text-brand-cream/60">
      <SeamFade />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-6 pb-12 sm:grid-cols-3">
        <div>
          <Logo variant="light" className="h-6" />
          <p className="mt-3 max-w-xs text-sm leading-relaxed">
            Inmobiliaria boutique en Sant Cugat del Vallès. Conocimiento,
            estrategia y confianza en cada operación.
          </p>
        </div>

        <div>
          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-brand-cream/40">
            Navegación
          </p>
          <ul className="space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="transition hover:text-brand-gold">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-brand-cream/40">
            Contacto
          </p>
          <ul className="space-y-2 text-sm">
            <li>Carrer Orient 84, Sant Cugat del Vallès, 08172</li>
            {EMAIL_CONTACTO && (
              <li>
                <a href={`mailto:${EMAIL_CONTACTO}`} className="transition hover:text-brand-gold">
                  {EMAIL_CONTACTO}
                </a>
              </li>
            )}
            <li>
              <a href="tel:+34648495983" className="transition hover:text-brand-gold">
                648 495 983
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/balorahome"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-brand-gold"
              >
                @balorahome
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-brand-cream/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 text-center text-xs sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-4">
            <p className="text-center">
              © {new Date().getFullYear()} Balora Home. Todos los derechos reservados.
            </p>
            <a href="/aviso-legal" className="transition hover:text-brand-gold">
              Aviso legal y privacidad
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
