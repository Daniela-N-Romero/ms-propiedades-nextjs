import { HomeSearch } from '@/features/buscador';
import { getDestacadas, getSubtiposPorTipoMercado } from "@/backend/services/property.service";
import { getZonasActivas } from '@/backend/services/zone.service'
import { PropertyCard } from "@/features/propiedades";
import { ContactoFormGeneral } from "@/features/contacto";
import BannerTasacion from "@/features/contacto/components/tasacion/banner-tasacion";

export const revalidate = 3600;

export default async function HomePage() {

  // 🔌 Traemos todas las zonas y localidades de Postgres en crudo
  const zonas = await getZonasActivas("industrial");
  const destacadas = await getDestacadas();
  const subtiposIndustrial = await getSubtiposPorTipoMercado("industrial");

const styles = {
  heroSection: "relative pt-20 pb-20 w-full md:h-[85vh] flex items-center justify-center bg-slate-900 bg-[url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center md:bg-[url('https://res.cloudinary.com/zemkjoec/image/upload/v1783458820/20260506_125705_b9nocz.jpg')] bg-cover bg-center",
  heroOverlay: "absolute inset-0 bg-brand-dark/50 z-0",
  heroOverlayGradient: "absolute inset-0 bg-linear-to-b from-brand-dark/40 to-transparent z-10",
  heroContent: "relative z-20 w-full max-w-5xl mx-auto px-4 flex flex-col items-center text-center space-y-8",
  slogan: "text-4xl md:text-6xl font-spartan font-bold text-white uppercase tracking-wider leading-tight drop-shadow-md",
  
  // Títulos generales
  sectionTitle: "text-3xl md:text-4xl font-spartan font-bold text-brand-dark text-center uppercase tracking-wide",
  
  // Banner de captación
  ctaSection: "w-full bg-brand-dark py-16 px-4 border-y-4 border-brand-green",
  ctaBtn: "inline-block bg-brand-orange hover:bg-amber-500 text-brand-dark font-spartan font-bold uppercase tracking-wider px-8 py-3.5 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5",
};

  return (
    <div className="space-y-20 pb-20">

      {/* 1. SECTION HERO (Imagen de fondo + Slogan + Buscador) */}
      <section className={styles.heroSection}>
        {/* Reemplazar src por la url de tu imagen o video de naves industriales */}
        <div className={styles.heroOverlay} />
        <div className={styles.heroOverlayGradient} />

        <div className={styles.heroContent}>
          <h1 className={styles.slogan}>
            Lotes y Naves Industriales <br />
            <span className="text-brand-orange">A la medida de tu empresa</span>
          </h1>

          <HomeSearch zonasDB={zonas} subtipos={subtiposIndustrial} />
        </div>
      </section>

      {/* 2. SECCIÓN PROPIEDADES DESTACADAS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className={styles.sectionTitle}>Propiedades Destacadas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-6">
          {destacadas.map((propiedad) => (
            <PropertyCard key={propiedad.id} propiedad={propiedad as any} />
          ))}
          {destacadas.length === 0 && (
            <p className="text-center text-slate-400 col-span-3 py-10">No hay propiedades destacadas en este momento.</p>
          )}
        </div>
      </section>

      {/* 3. SECCIÓN CAPTACIÓN / TASACIONES */}
      <section id="tasaciones" className={`${styles.ctaSection} scroll-mt-24`}>
        <BannerTasacion />
      </section>

      {/* 4. SECCIÓN CONTACTO Y FORMULARIO (CRM READY) */}
      <section id="contacto" className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <h2 className={styles.sectionTitle}>Contactanos</h2>
        <p className="text-center text-slate-500 mt-2 mb-10">Dejanos tu consulta y un asesor industrial se comunicará a la brevedad.</p>

        <ContactoFormGeneral />

      </section>
    </div>
  );
}