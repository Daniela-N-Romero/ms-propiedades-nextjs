import { formatPrecio } from "@/lib/utils-formatting";
import { ICONOS_CARACTERISTICAS } from "@/types/caracteristicas";
import { DescripcionExpandible } from "./descripcion-expandible";
import { FeatureLineIcon } from "../../../../components/ui/feature-icon-mapper";

interface FichaTecnicaProps {
  precio: number;
  moneda: string;
  financiacion?: string | null;
  superficieTotal: number | null;
  superficieCubierta: number | null;
  descripcion: string | null;
  caracteristicas?: Record<string, any> | null;
  subtipoNombre?: string;
  afterHighlights?: React.ReactNode;
}

export function FichaTecnica({
  precio,
  moneda,
  financiacion,
  superficieTotal,
  superficieCubierta,
  descripcion,
  caracteristicas,
  subtipoNombre,
  afterHighlights,
}: FichaTecnicaProps) {
  const formatCamelCase = (str: string) => {
    return str
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (s) => s.toUpperCase())
      .trim();
  };

  const caracteristicasValidas = Object.entries(caracteristicas || {}).filter(
    ([key, value]) => {
      if (key === "bano" && caracteristicas?.banos !== undefined) return false;
      if (value === null || value === undefined || value === "") return false;
      if (typeof value === "boolean") return value === true;
      if (typeof value === "number") return value > 0;
      if (typeof value === "object" && value !== null) {
        const obj = value as Record<string, any>;
        if (obj.custom) return Boolean(obj.label);
        return (
          obj.valor !== undefined && obj.valor !== "" && obj.valor !== null
        );
      }
      return true;
    }
  );

  return (
    <div className="space-y-6">
      {/* BARRA HIGHLIGHTS COMPACTA */}
      <div className="ms-card p-4 sm:p-6 grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4 md:divide-x md:divide-slate-100">
        <div className="flex flex-col justify-center">
          <span className="text-[10px] sm:text-xs font-spartan font-bold text-slate-400 uppercase tracking-wider mb-0.5">
            Valor
          </span>
          <span className="text-lg sm:text-2xl font-extrabold text-brand-green leading-tight">
            {formatPrecio(precio, moneda)}
          </span>
          {financiacion && (
            <span className="mt-1 inline-block text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-md w-fit">
              {financiacion}
            </span>
          )}
        </div>

        <div className="md:pl-5 flex flex-col justify-center">
          <span className="text-[10px] sm:text-xs font-spartan font-bold text-slate-400 uppercase tracking-wider mb-0.5">
            Sup. Total
          </span>
          <span className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-tight">
            {superficieTotal
              ? `${superficieTotal.toLocaleString("es-AR")} m²`
              : "Consultar"}
          </span>
        </div>

        <div className="md:pl-5 flex flex-col justify-center">
          <span className="text-[10px] sm:text-xs font-spartan font-bold text-slate-400 uppercase tracking-wider mb-0.5">
            Sup. Cubierta
          </span>
          <span className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-tight">
            {superficieCubierta
              ? `${superficieCubierta.toLocaleString("es-AR")} m²`
              : "0 m²"}
          </span>
        </div>

        <div className="md:pl-5 flex flex-col justify-center">
          <span className="text-[10px] sm:text-xs font-spartan font-bold text-slate-400 uppercase tracking-wider mb-0.5">
            Tipo
          </span>
          <span className="text-base sm:text-xl font-extrabold text-slate-900 leading-tight">
            {subtipoNombre || "Industrial"}
          </span>
        </div>
      </div>

      {/* BOTONES RÁPIDOS DE WHATSAPP EN MOBILE */}
      {afterHighlights}

      {/* EQUIPAMIENTO Y SERVICIOS (Limpio, sin tarjetas grises pesadas) */}
      {caracteristicasValidas.length > 0 && (
        <div>
          <h3 className="text-base sm:text-lg font-spartan font-bold text-slate-900 uppercase tracking-wider mb-3 border-b border-slate-100 pb-2">
            Equipamiento y Servicios
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 py-1">
            {caracteristicasValidas.map(([key, value]) => {
              let label = "";
              let rawEmoji = "";
              let valorFormateado = "";

              const valObj =
                typeof value === "object" && value !== null
                  ? (value as Record<string, any>)
                  : null;

              if (valObj && valObj.custom) {
                label = valObj.label;
                rawEmoji = valObj.icon || "";
              } else {
                const metaKey =
                  key === "oficinasM2"
                    ? "oficinas"
                    : key === "bano"
                      ? "banos"
                      : key;
                const meta = ICONOS_CARACTERISTICAS[metaKey] || {
                  label: formatCamelCase(key),
                  icon: "",
                };
                label = meta.label;
                rawEmoji = meta.icon;

                if (valObj) {
                  const modo = valObj.modo || "cant";
                  const val = valObj.valor;
                  if (val !== undefined && val !== "") {
                    valorFormateado = `: ${val} ${modo === "m2" ? "m²" : ""}`.trimEnd();
                  }
                } else if (
                  typeof value === "string" &&
                  key === "potenciaElectrica"
                ) {
                  valorFormateado = `: ${value}`;
                } else if (
                  typeof value === "number" ||
                  typeof value === "string"
                ) {
                  valorFormateado = `: ${value}`;
                  if (key.toLowerCase().includes("altura")) {
                    valorFormateado += " m";
                  } else if (key === "oficinasM2") {
                    valorFormateado += " m²";
                  }
                }
              }

              return (
                <div
                  key={key}
                  className="flex items-center gap-2 py-1 text-slate-700"
                >
                  <FeatureLineIcon featureKey={key} rawEmoji={rawEmoji} />
                  <span className="text-xs sm:text-[13px] font-medium text-slate-700 leading-snug">
                    {label}
                    {typeof value !== "boolean" && valorFormateado && (
                      <strong className="font-bold text-slate-900">
                        {valorFormateado}
                      </strong>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DESCRIPCIÓN */}
      {descripcion && <DescripcionExpandible descripcion={descripcion} />}
    </div>
  );
}