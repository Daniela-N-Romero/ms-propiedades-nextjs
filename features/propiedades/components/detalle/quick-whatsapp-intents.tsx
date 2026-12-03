"use client";

import {
  useWhatsAppButtons,
  WHATSAPP_INTENTS,
  type WhatsAppIntentKey,
} from "../../hooks/use-whatsapp-buttons";

interface QuickWhatsAppIntentsProps {
  codigo: string;
  slug: string;
  titulo: string;
  precio: number;
  moneda: string;
  agente?: {
    nombre?: string | null;
    telefono?: string | null;
  } | null;
  variant?: "sidebar" | "mobile-strip";
}

const QUICK_INTENTS: WhatsAppIntentKey[] = ["visita", "tecnica", "condiciones"];

export function QuickWhatsAppIntents({
  codigo,
  slug,
  titulo,
  precio,
  moneda,
  agente,
  variant = "sidebar",
}: QuickWhatsAppIntentsProps) {
  const { handleWhatsAppClick } = useWhatsAppButtons({
    codigo,
    slug,
    titulo,
    precio,
    moneda,
    agente,
  });

  if (variant === "mobile-strip") {
    return (
      <div className="md:hidden bg-slate-50 border border-slate-200/90 rounded-2xl p-3 space-y-2">
        <span className="text-[10px] font-spartan font-bold uppercase tracking-wider text-slate-500 block">
          Consultas rápidas en un clic:
        </span>
        <div className="grid grid-cols-1 gap-1.5">
          {QUICK_INTENTS.map((intentKey) => {
            const item = WHATSAPP_INTENTS[intentKey];
            return (
              <button
                key={intentKey}
                type="button"
                onClick={(e) => handleWhatsAppClick(e, intentKey)}
                className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center justify-between active:scale-[0.99] transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                <span className="text-emerald-600 font-bold">→</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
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
  );
}