"use client";

import type { Agente } from "@/prisma/generated/client";
import ContactoCard from "./propiedad-contacto-form/contacto-card";
import {
  useWhatsAppButtons,
  WHATSAPP_INTENTS,
  type WhatsAppIntentKey,
} from "../../hooks/use-whatsapp-buttons";
import WhatsAppFloatingButton from "./whatsapp-floating-button";

interface ContactoSectionProps {
  codigo: string;
  titulo: string;
  slug: string;
  precio: number;
  moneda: string;
  agente: Agente;
  propiedadId: number;
}

const QUICK_INTENTS: WhatsAppIntentKey[] = ["visita", "tecnica", "condiciones"];

export default function ContactoSection({
  codigo,
  titulo,
  slug,
  precio,
  moneda,
  agente,
  propiedadId,
}: ContactoSectionProps) {
  const { handleWhatsAppClick } = useWhatsAppButtons({
    codigo,
    slug,
    titulo,
    precio,
    moneda,
    agente,
  });

  const agenteRole =
    agente.nombre === "Matías"
      ? "Martillero Público • CMYCP Col. 1219"
      : "Asesora Comercial • MS Propiedades";

  return (
    <>
      <div className="ms-card p-6 shadow-lg sticky top-24 space-y-5">
        {/* AGENTE ASIGNADO + AUTORIDAD */}
        <div className="space-y-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-primary text-white border-2 border-accent shrink-0 flex items-center justify-center font-spartan font-bold text-base">
              {agente.nombre[0]}
              {agente.apellido[0]}
            </div>
            <div>
              <h4 className="font-spartan font-bold text-slate-900 text-base leading-tight">
                {agente.nombre} {agente.apellido}
              </h4>
              <p className="text-xs text-slate-500 font-medium">{agenteRole}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-800 bg-emerald-50/80 border border-emerald-200/70 px-3 py-1.5 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Respuesta directa en menos de 15 min</span>
          </div>
        </div>

        {/* CTA PRINCIPAL WHATSAPP */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={(e) => handleWhatsAppClick(e, "general")}
            className="ms-btn-whatsapp w-full py-3.5 px-4 text-sm"
          >
            <span>💬 Consultar por WhatsApp</span>
          </button>

          {/* DISPARADORES RÁPIDOS DE INTENCIÓN */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-spartan font-bold uppercase tracking-wider text-slate-400 block">
              Consultas rápidas de un clic:
            </span>
            {QUICK_INTENTS.map((intentKey) => {
              const item = WHATSAPP_INTENTS[intentKey];
              return (
                <button
                  key={intentKey}
                  type="button"
                  onClick={(e) => handleWhatsAppClick(e, intentKey)}
                  className="w-full text-left px-3 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200/80 hover:border-emerald-300 text-xs font-semibold text-slate-700 hover:text-emerald-900 transition-colors flex items-center justify-between group cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  <span className="text-slate-400 group-hover:text-emerald-600 transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* FORMULARIO SIMPLIFICADO */}
        <ContactoCard
          propiedadId={propiedadId}
          codigo={codigo}
          titulo={titulo}
        />
      </div>

      {/* BOTONES FLOTANTES MOBILE + DESKTOP */}
      <WhatsAppFloatingButton
        codigo={codigo}
        slug={slug}
        titulo={titulo}
        precio={precio}
        moneda={moneda}
        agente={agente}
      />
    </>
  );
}