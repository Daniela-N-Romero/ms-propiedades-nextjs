"use client";

import { formatPrecio } from "@/lib/utils-formatting";
import { useWhatsAppButtons } from "@/features/propiedades/hooks/use-whatsapp-buttons";
import type { Agente } from "@prisma-client";

interface WhatsAppFloatingButtonProps {
  propiedadId?: number;
  codigo: string;
  slug: string;
  titulo: string;
  precio: number;
  moneda: string;
  agente: Agente;
}

function WhatsAppSvg({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.458 1.71 6.398L3.1 28.8l6.584-1.726a12.74 12.74 0 0 0 6.32 1.676h.006c7.058 0 12.796-5.74 12.796-12.8 0-3.42-1.332-6.636-3.75-9.054A12.716 12.716 0 0 0 16.004 3.2zm0 23.388h-.004a10.6 10.6 0 0 1-5.404-1.48l-.388-.23-3.906 1.024 1.042-3.808-.252-.402a10.584 10.584 0 0 1-1.626-5.642c0-5.862 4.77-10.632 10.638-10.632 2.84 0 5.51 1.108 7.518 3.116a10.566 10.566 0 0 1 3.114 7.522c0 5.864-4.772 10.632-10.632 10.632zm5.832-7.964c-.32-.16-1.892-.934-2.186-1.04-.292-.106-.506-.16-.718.16-.214.32-.826 1.04-1.012 1.254-.186.214-.374.24-.694.08-.32-.16-1.35-.498-2.572-1.588-.95-.848-1.592-1.896-1.778-2.216-.186-.32-.02-.492.14-.652.144-.144.32-.374.48-.56.16-.186.214-.32.32-.534.106-.214.054-.4-.026-.56-.08-.16-.718-1.732-.986-2.372-.258-.622-.522-.538-.718-.548l-.612-.01c-.214 0-.56.08-.854.4-.292.32-1.12 1.094-1.12 2.668 0 1.574 1.146 3.094 1.306 3.308.16.214 2.256 3.444 5.464 4.83.764.33 1.36.526 1.824.674.766.244 1.464.21 2.016.126.614-.092 1.892-.774 2.158-1.52.266-.748.266-1.388.186-1.52-.08-.134-.292-.214-.612-.374z" />
    </svg>
  );
}

export default function WhatsAppFloatingButton({
  codigo,
  slug,
  titulo,
  precio,
  moneda,
  agente,
}: WhatsAppFloatingButtonProps) {
  const { handleWhatsAppClick } = useWhatsAppButtons({
    codigo,
    slug,
    titulo,
    precio,
    moneda,
    agente,
  });

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-primary text-white border-t border-white/10 px-4 py-3 flex items-center justify-between gap-3 md:hidden shadow-[0_-8px_25px_rgba(0,0,0,0.25)]">
      <div className="min-w-0">
        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block">
          REF: {codigo}
        </span>
        <span className="text-base font-extrabold text-emerald-400 truncate block">
          {formatPrecio(precio, moneda)}
        </span>
      </div>

      <button
        type="button"
        onClick={(e) => handleWhatsAppClick(e, "general")}
        className="ms-btn-whatsapp animate-whatsapp-cta text-xs px-5 py-3 shrink-0"
      >
        <WhatsAppSvg className="w-4 h-4" />
        <span>Consultar Ahora</span>
      </button>
    </div>
  );
}