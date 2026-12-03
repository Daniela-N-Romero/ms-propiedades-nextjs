"use client";

import { useContactLinks } from "@/providers/config-provider";
import { ContactLinks } from "@/config/contact-links";
import { formatPrecio } from "@/lib/utils-formatting";
import { trackWhatsAppClick } from "@/lib/analytics";

export type WhatsAppIntentKey = "general" | "visita" | "tecnica" | "condiciones";

export interface WhatsAppIntentOption {
  key: WhatsAppIntentKey;
  label: string;
  icon: string;
  buildText: (ctx: { codigo: string; titulo: string; precioFormateado: string }) => string;
}

export const WHATSAPP_INTENTS: Record<WhatsAppIntentKey, WhatsAppIntentOption> = {
  general: {
    key: "general",
    label: "Consultar por WhatsApp",
    icon: "💬",
    buildText: ({ codigo, titulo, precioFormateado }) =>
      `Quisiera consultar por la propiedad REF: ${codigo} (${titulo}). Valor: ${precioFormateado}.`,
  },
  visita: {
    key: "visita",
    label: "Agendar visita",
    icon: "📅",
    buildText: ({ codigo, titulo }) =>
      `Quisiera coordinar una visita para ver la propiedad REF: ${codigo} (${titulo}). ¿Qué disponibilidad tienen esta semana?`,
  },
  tecnica: {
    key: "tecnica",
    label: "Conocer zonificación y servicios",
    icon: "📐",
    buildText: ({ codigo, titulo }) =>
      `Necesito confirmar zonificación y servicios disponibles de la propiedad REF: ${codigo} (${titulo}).`,
  },
  condiciones: {
    key: "condiciones",
    label: "Consultar condiciones",
    icon: "💰",
    buildText: ({ codigo, titulo, precioFormateado }) =>
      `Quisiera consultar condiciones comerciales, gastos de ingreso y posibilidades de negociación por REF: ${codigo} (${titulo} - ${precioFormateado}).`,
  },
};

export interface UseWhatsAppButtonsProps {
  propiedadId?: number;
  codigo: string;
  slug: string;
  titulo: string;
  precio: number;
  moneda: string;
  agente?: {
    nombre?: string | null;
    telefono?: string | null;
  } | null;
}

export function buildWhatsAppLink({
  codigo,
  slug,
  titulo,
  precio,
  moneda,
  agente,
  baseUrl,
  fallbackTelefono,
  fallbackWhatsappUrl,
  intent = "general",
}: UseWhatsAppButtonsProps & {
  baseUrl: string;
  fallbackTelefono?: string;
  fallbackWhatsappUrl?: string;
  intent?: WhatsAppIntentKey;
}) {
  const whatsappNumber = agente?.telefono || fallbackTelefono || "";
  const numeroLimpio = whatsappNumber.replace(/\D/g, "");
  const saludo = agente?.nombre ? `Hola ${agente.nombre}!` : "Hola!";
  const precioFormateado = formatPrecio(precio, moneda);
  const strategy = WHATSAPP_INTENTS[intent] || WHATSAPP_INTENTS.general;

  const cuerpo = strategy.buildText({ codigo, titulo, precioFormateado });
  const textoMensaje = `${saludo} ${cuerpo}\n${baseUrl}/propiedades/${slug}`;
  const whatsappText = encodeURIComponent(textoMensaje);

  if (!numeroLimpio) {
    return `${fallbackWhatsappUrl || ""}?text=${whatsappText}`;
  }
  return `https://wa.me/${numeroLimpio}?text=${whatsappText}`;
}

export function useWhatsAppButtons({
  codigo,
  slug,
  titulo,
  precio,
  moneda,
  agente,
}: UseWhatsAppButtonsProps) {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const links = useContactLinks() as ContactLinks;

  const getUrlForIntent = (intent: WhatsAppIntentKey = "general") =>
    buildWhatsAppLink({
      codigo,
      slug,
      titulo,
      precio,
      moneda,
      agente,
      baseUrl,
      fallbackTelefono: links?.telefono,
      fallbackWhatsappUrl: links?.whatsapp,
      intent,
    });

  const whatsAppUrl = getUrlForIntent("general");

  const handleWhatsAppClick = (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    intent: WhatsAppIntentKey = "general"
  ) => {
    e.preventDefault();
    trackWhatsAppClick({ codigo, titulo, precio, moneda, slug });
    const targetUrl = getUrlForIntent(intent);
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  return {
    whatsAppUrl,
    getUrlForIntent,
    handleWhatsAppClick,
  };
}