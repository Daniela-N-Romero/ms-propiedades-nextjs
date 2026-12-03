import { formatPrecio } from "@/lib/utils-formatting";
import { ICONOS_CARACTERISTICAS } from "@/types/caracteristicas";
import { DescripcionExpandible } from "./descripcion-expandible";

interface FichaTecnicaProps {
	precio: number;
	moneda: string;
	financiacion?: string | null;
	superficieTotal: number | null;
	superficieCubierta: number | null;
	descripcion: string | null;
	caracteristicas?: Record<string, any> | null;
	subtipoNombre?: string;
}

export const styles = {
	// Highlights Bar )
	highlightsContainer:
		"bg-white rounded-2xl p-6 shadow-sm border border-slate-100 my-6 grid grid-cols-2 md:grid-cols-4 gap-3 divide-y md:divide-y-0 md:divide-x divide-slate-100",
	highlightItem:
		"md:pt-0 md:pl-6 first:pt-0 first:pl-0 flex flex-col justify-start md:justify-center",
	highlightLabel:
		"text-xs font-spartan font-bold text-slate-400 uppercase tracking-wider mb-1",
	highlightValue: "text-xl md:text-2xl font-extrabold text-slate-900",
	highlightPrice: "text-xl md:text-2xl font-extrabold text-brand-green",

	// Bloque Principal de Ficha Técnica
	sectionTitle:
		"text-lg font-spartan font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2",
	descriptionText:
		"text-slate-600 leading-relaxed text-sm md:text-base whitespace-pre-line space-y-4",

	// Grid de Características con Íconos
	featuresGrid: "grid grid-cols-2 sm:grid-cols-3 gap-3 my-6",
	featureCard:
		"flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100/80 hover:bg-slate-100/50 transition-colors",
	featureIcon:
		"w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-base flex-shrink-0 border border-slate-100",
	featureLabel: "text-xs font-semibold text-slate-700",
};

export default function FichaTecnica({
	precio,
	moneda,
	financiacion,
	superficieTotal,
	superficieCubierta,
	descripcion,
	caracteristicas,
	subtipoNombre,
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
		},
	);

	return (
		<div className="space-y-8">
			{/* BARRA HIGHLIGHTS */}
			<div className={styles.highlightsContainer}>
				<div className={styles.highlightItem}>
					<span className={styles.highlightLabel}>Valor de la Propiedad</span>
					<span className={styles.highlightPrice}>
						{formatPrecio(precio, moneda)}
					</span>
					{financiacion && (
						<span className="inline-block text-[8px] font-bold text-emerald-700 bg-emerald-100 px-0.5 py-0.5 rounded-md">
							💳 {financiacion}
						</span>
					)}
				</div>

				<div className={styles.highlightItem}>
					<span className={styles.highlightLabel}>Superficie Total</span>
					<span className={styles.highlightValue}>
						{superficieTotal
							? `${superficieTotal.toLocaleString("es-AR")} m²`
							: "Consultar"}
					</span>
				</div>

				<div className={styles.highlightItem}>
					<span className={styles.highlightLabel}>Superficie Cubierta</span>
					<span className={styles.highlightValue}>
						{superficieCubierta
							? `${superficieCubierta.toLocaleString("es-AR")} m²`
							: "0 m²"}
					</span>
				</div>

				<div className={styles.highlightItem}>
					<span className={styles.highlightLabel}>Tipo de Inmueble</span>
					<span className={styles.highlightValue}>
						{subtipoNombre || "Industrial"}
					</span>
				</div>
			</div>

			{/* DICCIONARIO DE CARACTERÍSTICAS */}
			{caracteristicasValidas.length > 0 && (
				<div>
					<h3 className="text-base sm:text-lg font-spartan font-bold text-slate-900 uppercase tracking-wider mb-3 border-b border-slate-100 pb-2">
						Equipamiento y Servicios
					</h3>
					<div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 my-4">
						{caracteristicasValidas.map(([key, value]) => {
							let label = "";
							let icon = "✔";
							let valorFormateado = "";

							const valObj =
								typeof value === "object" && value !== null
									? (value as Record<string, any>)
									: null;

							// A. Si es una característica PERSONALIZADA
							if (valObj && valObj.custom) {
								label = valObj.label;
								icon = valObj.icon || "✨";
							} else {
								const metaKey =
									key === "oficinasM2"
										? "oficinas"
										: key === "bano"
											? "banos"
											: key;
								const meta = ICONOS_CARACTERISTICAS[metaKey] || {
									label: formatCamelCase(key),
									icon: "✔",
								};
								label = meta.label;
								icon = meta.icon;

								// B. Formato Híbrido { modo: 'm2' | 'cant', valor: 50 }
								if (valObj) {
									const modo = valObj.modo || "cant";
									const val = valObj.valor;
									if (val !== undefined && val !== "") {
										valorFormateado = `: ${val} ${modo === "m2" ? "m²" : modo === "cant" && Number(val) === 1 ? "" : ""}`;
									}
								}
								// C. Selects (Ej: Potencia T1/T2/T3)
								else if (
									typeof value === "string" &&
									key === "potenciaElectrica"
								) {
									valorFormateado = `: ${value}`;
								}
								// D. Antiguos Numéricos
								else if (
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
									className="flex items-center gap-2 sm:gap-3 px-2.5 py-2 sm:p-3 bg-slate-50 rounded-xl border border-slate-100/90"
								>
									<span className="text-sm sm:text-base shrink-0 sm:w-8 sm:h-8 sm:rounded-lg sm:bg-white sm:shadow-xs sm:flex sm:items-center sm:justify-center sm:border sm:border-slate-100">
										{icon}
									</span>
									<span className="text-[11px] sm:text-xs font-semibold text-slate-700 leading-tight">
										{label}
										{typeof value !== "boolean" && valorFormateado}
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
