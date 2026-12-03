"use client";

import { useState } from "react";

interface DescripcionExpandibleProps {
  descripcion: string;
  caracteresUmbral?: number;
}

export function DescripcionExpandible({
  descripcion,
  caracteresUmbral = 340,
}: DescripcionExpandibleProps) {
  const [expandida, setExpandida] = useState(false);
  const esLarga = descripcion.length > caracteresUmbral;
  const mostrarFirma = !esLarga || expandida;

  return (
    <div className="mb-6">
      <h3 className="text-base sm:text-lg font-spartan font-bold text-slate-900 uppercase tracking-wider mb-3 border-b border-slate-100 pb-2">
        Descripción General
      </h3>

      <div className="relative">
        <div
          className={`text-slate-600 leading-relaxed text-sm md:text-base whitespace-pre-line transition-all duration-300 ${
            !expandida && esLarga ? "max-h-40 overflow-hidden" : ""
          }`}
        >
          {descripcion}

          {mostrarFirma && (
            <p className="mt-4 text-xs text-slate-500 font-bold">
              MS PROPIEDADES INDUSTRIALES — Matías Settecerze Col. 1219
            </p>
          )}
        </div>

        {/* Degradado blanco inferior cuando está colapsada */}
        {!expandida && esLarga && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/85 to-transparent"
          />
        )}
      </div>

      {esLarga && (
        <button
          type="button"
          onClick={() => setExpandida((prev) => !prev)}
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-spartan font-bold uppercase tracking-wider text-primary hover:text-accent transition-colors cursor-pointer"
        >
          <span>{expandida ? "Mostrar menos ▲" : "Leer descripción completa ▼"}</span>
        </button>
      )}
    </div>
  );
}