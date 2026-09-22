import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Manifesto from "@/components/Manifesto";
import Concepto from "@/components/Concepto";
import Metodo from "@/components/Metodo";
import Servicios from "@/components/Servicios";
import Propiedades from "@/components/Propiedades";
import Resenas from "@/components/Resenas";
import Contacto from "@/components/Contacto";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Manifesto />
      <Concepto />
      <Metodo />
      <Servicios />
      <Propiedades />
      <Resenas />
      <Contacto />
      <Footer />
      <ScrollToTop />
    </>
  );
}
