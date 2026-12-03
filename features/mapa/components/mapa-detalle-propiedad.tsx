import MapaPropiedades from './mapa-propiedades';
import Link from 'next/link';

interface MapaDetallePropiedadProps {
  propiedad: {
    id: number;
    codigo: string;
    slug: string;
    titulo: string;
    precio: number;
    superficieTotal: number;
    superficieCubierta: number;
    moneda: string;
    latitud: number;
    longitud: number;
    direccionTexto?: string;
    zonaNombre: string;
    imagenPortada?: string;
    tipoInmueble: string;
  };
}

export default function MapaDetallePropiedad({ propiedad }: MapaDetallePropiedadProps) {
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${propiedad.latitud},${propiedad.longitud}`;

  return (
    <div className="ms-card p-4 sm:p-6 space-y-3.5">
      {/* HEADER COMPACTO */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-bold font-spartan text-slate-900 uppercase tracking-wide">
            Ubicación y Entorno
          </h3>
          <p className="text-slate-500 text-xs truncate mt-0.5">
            📍 {propiedad.direccionTexto || propiedad.zonaNombre}
          </p>
        </div>

        <Link
          href={`/propiedades/mapa?lat=${propiedad.latitud}&lng=${propiedad.longitud}&zoom=15&mercado=${propiedad.tipoInmueble}&propiedadId=${propiedad.id}`}
          className="shrink-0 text-xs font-spartan font-bold text-primary hover:text-accent bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-lg transition-colors"
        >
          Ver mapa general ↗
        </Link>
      </div>

      {/* MAPA INTERACTIVO CON ALTURA PROPORCIONADA EN MOBILE */}
      {propiedad.latitud && propiedad.longitud ? (
        <div className="h-52 sm:h-72 w-full rounded-xl overflow-hidden border border-slate-100 relative">
          <MapaPropiedades
            propiedades={[propiedad]}
            centroInicial={[propiedad.latitud, propiedad.longitud]}
            zoomInicial={14}
          />
        </div>
      ) : (
        <div className="h-44 w-full rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
          Ubicación en mapa no especificada
        </div>
      )}

      {/* ACCIÓN ÚNICA DE NAVEGACIÓN EXTERNA */}
      <div>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-spartan font-bold uppercase tracking-wider rounded-xl transition-colors"
        >
          <span>🗺️ Cómo llegar en Google Maps</span>
          <span>↗</span>
        </a>
      </div>
    </div>
  );
}