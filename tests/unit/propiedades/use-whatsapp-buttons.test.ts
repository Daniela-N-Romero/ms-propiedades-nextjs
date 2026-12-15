import { describe, it, expect } from "vitest";
import { buildWhatsAppLink } from "../../../features/propiedades/hooks/use-whatsapp-buttons";

describe("buildWhatsAppLink", () => {
  const baseParams = {
    codigo: "IND-104",
    slug: "nave-industrial-hudson-2800m2",
    titulo: "Nave Industrial Hudson",
    precio: 12600,
    moneda: "USD",
    baseUrl: "https://mspropiedadesindustrial.com.ar",
    agente: { nombre: "Matías", telefono: "+54 9 11 3635-8302" },
  };

  it("construye la URL limpia con teléfono del agente y mensaje general", () => {
    const url = buildWhatsAppLink({ ...baseParams, intent: "general" });
    expect(url).toContain("https://wa.me/5491136358302?text=");
    const decoded = decodeURIComponent(url.split("?text=")[1]);
    expect(decoded).toContain("Hola Matías!");
    expect(decoded).toContain("REF: IND-104");
    expect(decoded).toContain("https://mspropiedadesindustrial.com.ar/propiedades/nave-industrial-hudson-2800m2");
  });

  it("aplica la estrategia de mensaje para visita técnica", () => {
    const url = buildWhatsAppLink({ ...baseParams, intent: "visita" });
    const decoded = decodeURIComponent(url.split("?text=")[1]);
    expect(decoded).toContain("coordinar una visita");
  });

  it("usa el link de respaldo cuando no hay teléfono cargado", () => {
    const url = buildWhatsAppLink({
      ...baseParams,
      agente: null,
      fallbackTelefono: "",
      fallbackWhatsappUrl: "https://wa.me/5491100000000",
    });
    expect(url.startsWith("https://wa.me/5491100000000?text=")).toBe(true);
  });
});