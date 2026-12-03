"use client";

import { CustomImage } from "@/components/ui/custom-image";
import type { EstadoPropiedadEnum, Imagen } from "@prisma-client";
import { AccionesPropiedad } from "./acciones-propiedad";
import { useGalleryLightbox } from "../../hooks/use-gallery-lightbox";

const STATUS_COLORS: Record<string, string> = {
  alquilada: "text-red-600/80",
  vendida: "text-red-600/80",
  reservada: "text-amber-600/80",
  disponible: "text-emerald-600/80",
};

interface GaleriaHeroProps {
  titulo: string;
  codigo: string;
  categoria: string;
  zonaNombre: string;
  padreZonaNombre?: string;
  imagenes: Imagen[];
  propiedadStatus: EstadoPropiedadEnum;
  videoUrl?: string;
}

export default function GaleriaHero({
  titulo,
  codigo,
  categoria,
  zonaNombre,
  padreZonaNombre,
  imagenes,
  propiedadStatus,
  videoUrl,
}: GaleriaHeroProps) {
  const fotosDisplay: Imagen[] =
    imagenes && imagenes.length > 0
      ? imagenes
      : [
          {
            id: 0,
            url: "/images/placeholder.png",
            urlWatermark: null,
            orden: 0,
            propiedadId: 0,
          },
        ];

  const {
    isOpen,
    currentIndex,
    setCurrentIndex,
    openAt,
    close,
    next,
    prev,
  } = useGalleryLightbox(fotosDisplay.length);

  const getImageUrl = (img?: Imagen) => {
    if (!img) return "/images/placeholder.png";
    return img.urlWatermark || img.url || "/images/placeholder.png";
  };

  const statusColorClass =
    STATUS_COLORS[propiedadStatus.toLowerCase()] || "text-slate-500";

  return (
    <div className="space-y-4">
      {/* ENCABEZADO / TITULAR */}
      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-block text-xs font-spartan font-bold uppercase tracking-wider px-2.5 py-1 bg-accent text-white rounded-md">
              En {categoria}
            </span>
            <span className="inline-block text-xs font-spartan font-bold uppercase tracking-wider px-2.5 py-1 bg-slate-200 text-slate-700 rounded-md">
              CÓDIGO: {codigo}
            </span>
          </div>

          <div className="shrink-0 md:hidden">
            <AccionesPropiedad titulo={titulo} codigo={codigo} variant="icons" />
          </div>
        </div>

        <div className="mt-2 md:flex md:items-start md:justify-between md:gap-4">
          <h1 className="text-xl md:text-3xl font-extrabold text-slate-900 leading-tight">
            {titulo}{" "}
            <span className={`uppercase font-bold whitespace-nowrap ${statusColorClass}`}>
              - {propiedadStatus}
            </span>
          </h1>

          <div className="hidden shrink-0 pt-1 md:block">
            <AccionesPropiedad titulo={titulo} codigo={codigo} variant="icons" />
          </div>
        </div>

        <p className="text-sm text-slate-500 flex items-center gap-1 font-medium">
          📍 {padreZonaNombre ? `${padreZonaNombre} > ` : ""}
          {zonaNombre}
        </p>
      </div>

      {/* GRID MOSAICO DE FOTOS (HERO) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 rounded-2xl overflow-hidden relative cursor-pointer max-h-120">
        <div
          className="md:col-span-2 relative aspect-4/3 md:aspect-auto w-full overflow-hidden"
          onClick={() => openAt(0)}
        >
          <CustomImage
            src={getImageUrl(fotosDisplay[0])}
            alt={titulo}
            fill
            preload
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500 object-center"
          />
        </div>

        <div className="hidden md:grid grid-cols-2 col-span-2 gap-2 h-full">
          {fotosDisplay.slice(1, 5).map((img, idx) => (
            <div
              key={img.id || idx}
              className="relative aspect-4/3 h-full overflow-hidden bg-slate-100"
              onClick={() => openAt(idx + 1)}
            >
              <CustomImage
                src={getImageUrl(img)}
                alt={`${titulo} - foto ${idx + 2}`}
                fill
                unoptimized
                sizes="25vw"
                className="object-cover hover:scale-110 transition-transform duration-500"
              />
            </div>
          ))}
        </div>

        {/* BOTONES FLOTANTES SOBRE GALERÍA */}
        <div className="absolute bottom-3 right-3 md:bottom-4 md:right-4 z-10 flex flex-col items-end gap-2">
          {videoUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                document
                  .getElementById("seccion-video")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
              className="bg-white/95 backdrop-blur-md hover:bg-white text-slate-900 text-xs font-spartan font-bold uppercase tracking-wider px-3.5 py-2.5 rounded-xl shadow-lg transition-all flex items-center gap-2 border border-slate-200 hover:scale-105 whitespace-nowrap cursor-pointer"
            >
              🎥 Ver Video
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openAt(0);
            }}
            className="bg-white/95 backdrop-blur-md hover:bg-white text-slate-900 text-xs font-spartan font-bold uppercase tracking-wider px-3.5 py-2.5 rounded-xl shadow-lg transition-all flex items-center gap-2 border border-slate-200 hover:scale-105 whitespace-nowrap cursor-pointer"
          >
            📷 Ver todas las fotos ({fotosDisplay.length})
          </button>
        </div>
      </div>

      {/* LIGHTBOX FULLSCREEN */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col justify-between p-4 md:p-8"
          onClick={close}
        >
          <div className="flex justify-between items-center text-white z-20">
            <span className="text-xs font-spartan font-bold uppercase tracking-widest text-slate-400">
              Foto {currentIndex + 1} de {fotosDisplay.length} — REF: {codigo}
            </span>
            <button
              type="button"
              onClick={close}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-lg font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            {fotosDisplay.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                className="absolute left-2 md:left-6 z-20 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-xl font-bold backdrop-blur-sm cursor-pointer"
              >
                ‹
              </button>
            )}

            <div className="relative w-full h-full max-w-5xl max-h-[80vh]">
              <CustomImage
                src={getImageUrl(fotosDisplay[currentIndex])}
                alt={titulo}
                fill
                priority
                unoptimized
                className="object-contain"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {fotosDisplay.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                className="absolute right-2 md:right-6 z-20 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-xl font-bold backdrop-blur-sm cursor-pointer"
              >
                ›
              </button>
            )}
          </div>

          <div
            className="flex gap-2 justify-center overflow-x-auto py-2 z-20"
            onClick={(e) => e.stopPropagation()}
          >
            {fotosDisplay.map((img, idx) => (
              <button
                key={img.id || idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`relative w-16 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                  currentIndex === idx
                    ? "border-accent scale-105"
                    : "border-transparent opacity-50 hover:opacity-100"
                }`}
              >
                <CustomImage
                  src={getImageUrl(img)}
                  alt="thumb"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}