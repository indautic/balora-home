import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EMAIL_CONTACTO } from "@/lib/contacto";

export const metadata: Metadata = {
  title: "Aviso legal y política de privacidad | Balora Home",
};

export default function AvisoLegalPage() {
  return (
    <>
      <Navbar />
      <main className="bg-brand-cream px-6 pb-24 pt-36 sm:pt-44">
        <div className="mx-auto max-w-3xl">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-brand-tan">
            Información legal
          </p>
          <h1 className="font-serif-display text-4xl text-brand-dark sm:text-5xl">
            Aviso legal y política de privacidad
          </h1>

          <div className="mt-4 rounded-sm border border-brand-gold/40 bg-brand-gold/10 p-4 text-sm text-brand-brown/90">
            <strong>Plantilla pendiente de completar.</strong> Los datos
            fiscales exactos (NIF/CIF, forma jurídica, nº de colegiado si
            aplica) los tiene que confirmar el propietario del negocio antes
            de publicar — no son datos que deba rellenar yo.
          </div>

          <div className="prose-legal mt-10 space-y-8 text-sm leading-relaxed text-brand-brown/90">
            <section>
              <h2 className="font-serif-display text-2xl text-brand-dark">
                1. Responsable del tratamiento
              </h2>
              <p className="mt-3">
                <strong>Titular:</strong> [Nombre legal de la empresa o
                persona autónoma titular de Balora Home] · <strong>NIF/CIF:</strong>{" "}
                [pendiente] · <strong>Domicilio:</strong> Carrer Orient 84,
                Sant Cugat del Vallès, 08172, Barcelona ·{" "}
                {EMAIL_CONTACTO && (
                  <>
                    <strong>Email:</strong>{" "}
                    <a href={`mailto:${EMAIL_CONTACTO}`} className="underline">
                      {EMAIL_CONTACTO}
                    </a>{" "}
                    ·{" "}
                  </>
                )}
                <strong>Teléfono:</strong> 648 495 983.
              </p>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl text-brand-dark">
                2. Finalidad del tratamiento de datos
              </h2>
              <p className="mt-3">
                Los datos personales facilitados a través de
                WhatsApp, del teléfono o del correo electrónico se utilizan
                únicamente para responder a la solicitud de información,
                valoración de propiedades o gestión de la relación comercial
                con el usuario. No se utilizan para ninguna otra finalidad ni
                se ceden a terceros salvo obligación legal.
              </p>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl text-brand-dark">
                3. Legitimación
              </h2>
              <p className="mt-3">
                La base legal para el tratamiento de los datos es el
                consentimiento expreso del usuario al rellenar el formulario o
                iniciar una conversación, así como la ejecución de las
                medidas precontractuales necesarias para atender su solicitud
                (art. 6.1.a y 6.1.b RGPD).
              </p>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl text-brand-dark">
                4. Conservación de los datos
              </h2>
              <p className="mt-3">
                Los datos se conservan únicamente durante el tiempo necesario
                para gestionar la solicitud o la relación comercial, y no más
                allá de lo exigido por la normativa aplicable.
              </p>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl text-brand-dark">
                5. Destinatarios
              </h2>
              <p className="mt-3">
                No se ceden datos a terceros, salvo a los proveedores
                estrictamente necesarios para prestar el servicio (por
                ejemplo, el proveedor de hosting de esta web) y siempre bajo
                los acuerdos de tratamiento de datos exigidos por la
                normativa.
              </p>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl text-brand-dark">
                6. Derechos de las personas usuarias
              </h2>
              <p className="mt-3">
                Cualquier persona tiene derecho a acceder, rectificar y
                suprimir sus datos, así como a ejercer los derechos de
                limitación, oposición y portabilidad, escribiendo a{" "}
                {EMAIL_CONTACTO ? (
                  <a href={`mailto:${EMAIL_CONTACTO}`} className="underline">
                    {EMAIL_CONTACTO}
                  </a>
                ) : (
                  <>Balora Home por WhatsApp o por teléfono (648 495 983)</>
                )}
                .
              </p>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl text-brand-dark">
                7. Cookies
              </h2>
              <p className="mt-3">
                Esta web no utiliza cookies propias de seguimiento ni de
                analítica, por lo que no requiere un banner de consentimiento
                de cookies. El mapa incrustado en la sección de contacto se
                sirve directamente desde Google Maps, cuyo propio proveedor
                puede aplicar su política de cookies conforme a su{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  política de privacidad
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl text-brand-dark">
                8. Propiedad intelectual
              </h2>
              <p className="mt-3">
                Los contenidos de esta web (textos, imágenes, marca y diseño)
                son propiedad de Balora Home o se utilizan con la debida
                autorización, y no pueden reproducirse sin permiso expreso.
              </p>
            </section>
          </div>

          <p className="mt-12 text-xs text-brand-brown/50">
            Última actualización: {new Date().toLocaleDateString("es-ES")}.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
