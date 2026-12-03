"use client";

import type { Agente } from "@/prisma/generated/client";
import ContactoCard from "./propiedad-contacto-form/contacto-card";
import {
  useWhatsAppButtons,
  type WhatsAppIntentKey,
} from "../../hooks/use-whatsapp-buttons";
import WhatsAppFloatingButton from "./whatsapp-floating-button";
import { QuickWhatsAppIntents } from "./quick-whatsapp-intents";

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
            <div className="w-12 h-12 rounded-full bg-primary text-white border-2 border-accent shrink-0 overflow-hidden flex items-center justify-center font-spartan font-bold text-base relative">
              {agente.fotoUrl ? (
                <img
                  src={agente.fotoUrl}
                  alt={`${agente.nombre} ${agente.apellido}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>
                  {agente.nombre[0]}
                  {agente.apellido[0]}
                </span>
              )}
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
          <QuickWhatsAppIntents
            variant="sidebar"
            codigo={codigo}
            slug={slug}
            titulo={titulo}
            precio={precio}
            moneda={moneda}
            agente={agente}
          />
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