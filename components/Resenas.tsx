import { getPublishedReviews } from "@/lib/reviews";
import Reveal, { RevealStagger, RevealItem } from "@/components/Reveal";

// Follows Propiedades (cream-soft) — tones are close enough not to need a
// SeamFade, same treatment as the Método → Servicios → Propiedades run.
export default function Resenas() {
  const reviews = getPublishedReviews();
  if (reviews.length === 0) return null;

  return (
    <section className="bg-brand-cream py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-6">
        <Reveal className="mb-14 text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-brand-tan">
            Lo que dicen de nosotros
          </p>
          <h2 className="font-serif-display text-4xl text-brand-dark sm:text-5xl">
            Clientes que ya han confiado en Balora Home.
          </h2>
        </Reveal>

        <RevealStagger className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <RevealItem
              key={r.id}
              className="rounded-sm border border-brand-tan/30 bg-white/50 p-7"
            >
              <span
                aria-hidden
                className="font-serif-display text-5xl text-brand-gold/40"
              >
                &ldquo;
              </span>
              <p className="-mt-4 text-left text-sm leading-relaxed text-brand-brown/90">
                {r.quote}
              </p>
              <p className="mt-5 font-serif-display text-lg text-brand-dark">
                {r.author}
              </p>
              {r.context && (
                <p className="text-xs uppercase tracking-wider text-brand-tan">
                  {r.context}
                </p>
              )}
            </RevealItem>
          ))}
        </RevealStagger>
      </div>
    </section>
  );
}
