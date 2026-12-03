import { PropertyCard } from "@/features/propiedades/components/property-card";

interface PropiedadesSimilaresProps {
  propiedades: any[];
}

export function PropiedadesSimilares({ propiedades }: PropiedadesSimilaresProps) {
  if (!propiedades || propiedades.length === 0) return null;

  return (
    <section className="mt-10 sm:mt-16 pt-8 sm:pt-12 border-t border-slate-200">
      <div className="flex items-end justify-between mb-5 sm:mb-8 gap-2">
        <div>
          <h2 className="text-lg md:text-2xl font-spartan font-bold text-slate-900 uppercase tracking-wider">
            🏢 Propiedades Similares
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Opciones recomendadas con características o ubicación semejantes.
          </p>
        </div>
        <span className="text-[11px] font-bold text-slate-400 md:hidden shrink-0">
          Deslizá →
        </span>
      </div>

      {/* Carrusel horizontal en mobile, grilla de 3 en desktop */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
        {propiedades.map((prop) => (
          <div
            key={prop.id}
            className="w-[80vw] max-w-[310px] shrink-0 snap-start md:w-auto md:max-w-none pl-3"
          >
            <PropertyCard propiedad={prop} />
          </div>
        ))}
      </div>
    </section>
  );
}