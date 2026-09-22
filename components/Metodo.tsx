import Reveal from "@/components/Reveal";
import MetodoSteps from "@/components/MetodoSteps";
import SeamFade from "@/components/SeamFade";

export default function Metodo() {
  return (
    <section id="metodo" className="relative bg-brand-cream-soft py-24 sm:py-32">
      <SeamFade />
      <div className="relative mx-auto max-w-5xl px-6">
        <Reveal className="mb-16 text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-brand-tan">
            El Método Balora®
          </p>
          <h2 className="font-serif-display text-4xl text-brand-dark sm:text-5xl">
            Un proceso, cinco pasos, una tranquilidad.
          </h2>
          <p className="mx-auto mt-4 max-w-none text-center text-brand-brown/85 sm:whitespace-nowrap">
            Escuchar antes de actuar. Comprender antes de proponer.
            Planificar antes de comercializar.
          </p>
        </Reveal>

        <MetodoSteps />
      </div>
    </section>
  );
}
