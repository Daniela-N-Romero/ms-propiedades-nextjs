"use client";
import { Check } from "lucide-react";
import { useState } from "react";
import { FormProvider, useWatch } from "react-hook-form";
import { usePropertyForm } from "./hooks/use-property-form";
import { usePropertyCascades } from "./hooks/use-property-cascades";

import { LocationSection } from "./components/location-section";
import { ComercialSection } from "./components/comercial-section";
import { DynamicFeaturesSection } from "./components/dynamic-features-section";
import { MultimediaSection } from "./components/multimedia-section";
import { StatusSection } from "./components/status-section";

import type {
	ZonaServer,
	PropertyFullData,
	ParqueIndustrialServer,
} from "@/types/server-data";
import type { TipoInmueble, Agente, Propietario, Colega } from "@prisma-client";

type TabId = "ubicacion" | "comercial" | "tecnica" | "multimedia" | "seo";

const TAB_FIELDS: Record<TabId, (keyof PropertyFullData | "isMapConfirmed")[]> =
	{
		ubicacion: [
			"zonaId",
			"latitud",
			"longitud",
			"isMapConfirmed",
			"direccionPersonalizada",
			"parqueIndustrialId",
		],
		comercial: [
			"titulo",
			"tipoInmuebleId",
			"categoria",
			"moneda",
			"precio",
			"financiacion",
			"superficieTotal",
			"superficieCubierta",
			"agenteId",
			"origen",
			"propietarioId",
			"colegaId",
			"descripcion",
		],
		tecnica: ["caracteristicas"],
		multimedia: ["imagenes", "imagenMetaUrl", "videoUrl", "pdfUrl"],
		seo: ["slug", "notasPrivadas"],
	};

const TABS: { id: TabId; label: string; icon: string }[] = [
	{ id: "comercial", label: "Comercial", icon: "💼" },
	{ id: "ubicacion", label: "Ubicación", icon: "📍" },
	{ id: "tecnica", label: "Técnica", icon: "🛠️" },
	{ id: "multimedia", label: "Multimedia", icon: "📷" },
	{ id: "seo", label: "SEO y Estado", icon: "⚙️" },
];

interface PropertyFormProps {
	initialData?: PropertyFullData | null;
	mercados: TipoInmueble[];
	subtiposIniciales?: TipoInmueble[];
	zonasPadre: ZonaServer[];
	localidadesIniciales?: ZonaServer[];
	agentes: Agente[];
	propietarios: Propietario[];
	colegas: Colega[];
	parques?: ParqueIndustrialServer[];
}

export default function PropertyForm({
	initialData,
	mercados,
	subtiposIniciales = [],
	zonasPadre,
	localidadesIniciales = [],
	agentes,
	propietarios,
	colegas,
	parques = [],
}: PropertyFormProps) {
	const [activeTab, setActiveTab] = useState<TabId>("ubicacion");

	const {
		form,
		isSubmitting,
		actionType,
		errorMsg,
		handleSaveAsDraft,
		handlePublishSubmit,
		onError,
	} = usePropertyForm(initialData);

	const mercadoPadreInicialId =
		initialData?.tipoInmueble?.padreId || initialData?.tipoInmuebleId || 0;
	const localidadActual = initialData?.zona;
	const regionInicialId = localidadActual?.padre?.padreId
		? localidadActual.padre.padreId
		: localidadActual?.padreId || 0;
	const partidoInicialId = localidadActual?.padre?.padreId
		? localidadActual.padreId
		: localidadActual?.id || 0;

	const cascades = usePropertyCascades({
		subtiposIniciales,
		localidadesIniciales,
		mercadoPadreInicialId,
		regionInicialId,
		partidoInicialId,
	});

	const errors = form.formState.errors as Record<string, unknown>;
	const totalErrors = Object.keys(errors).length;

	const getTabErrorCount = (tabId: TabId) =>
		TAB_FIELDS[tabId].filter((field) => Boolean(errors[field as string]))
			.length;

	// Slug del mercado elegido para la pestaña Técnica
	const mercadoSeleccionado = mercados.find(
		(m) => m.id === cascades.selectedMercadoId,
	);
	const mercadoSlugActual = mercadoSeleccionado?.slug?.toLowerCase() || "";

	const [folderId] = useState<string>(() =>
		initialData?.id
			? initialData.id.toString()
			: `propiedad-${crypto.randomUUID().slice(0, 8)}`
		);

	// Si falla la validación al publicar, salta a la primera pestaña con error
	const handleInvalidSubmit = () => {
		onError();
		const firstTabWithError = TABS.find((tab) => getTabErrorCount(tab.id) > 0);
		if (firstTabWithError) {
			setActiveTab(firstTabWithError.id);
		}
	};

	const watchedValues = useWatch({ control: form.control });

	const isTabComplete = (tabId: TabId): boolean => {
		if (getTabErrorCount(tabId) > 0) return false;

		switch (tabId) {
			case "ubicacion":
				return Boolean(
					watchedValues.isMapConfirmed && Number(watchedValues.zonaId) > 0,
				);
			case "comercial": {
				const hasOrigenOk =
					watchedValues.origen === "own"
						? true
						: watchedValues.origen === "fromColleague"
							? Number(watchedValues.colegaId) > 0
							: false;

				return Boolean(
					watchedValues.titulo?.trim() &&
					Number(watchedValues.tipoInmuebleId) > 0 &&
					watchedValues.categoria &&
					watchedValues.moneda &&
					Number(watchedValues.precio) > 0 &&
					Number(watchedValues.superficieTotal) > 0 &&
					watchedValues.agenteId &&
					hasOrigenOk &&
					watchedValues.descripcion?.trim(),
				);
			}
			case "tecnica":
				return Object.keys(watchedValues.caracteristicas || {}).length > 0;
			case "multimedia": {
				const imgs = watchedValues.imagenes || [];
				return imgs.some((img) => {
					const url = typeof img === "string" ? img : img?.url;
					return Boolean(url && url !== "/images/placeholder.png");
				});
			}
			case "seo":
				return true; // Opcional
			default:
				return false;
		}
	};

  const currentTabIndex = TABS.findIndex((t) => t.id === activeTab);
  const isFirstTab = currentTabIndex === 0;
  const isLastTab = currentTabIndex === TABS.length - 1;

	return (
		<FormProvider {...form}>
			<form
				noValidate
				onSubmit={form.handleSubmit(
					handlePublishSubmit as any,
					handleInvalidSubmit,
				)}
				className="space-y-4 max-w-6xl mx-auto px-4 py-4"
			>
				{/* HEADER PRINCIPAL */}
				<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 gap-4">
					<div>
						<h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
							{initialData?.id
								? "✏️ Editar Propiedad"
								: "➕ Cargar Nueva Propiedad"}
						</h1>
						<p className="text-xs text-slate-500 mt-1">
							Completá cada pestaña. Podés guardar borrador en cualquier momento
							o publicar cuando esté lista.
						</p>
					</div>

					<div className="flex items-center gap-2 w-full sm:w-auto">
						<button
							type="button"
							disabled={isSubmitting}
							onClick={handleSaveAsDraft}
							className="px-4 py-2.5 text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl transition disabled:opacity-50 cursor-pointer"
						>
							{isSubmitting && actionType === "draft"
								? "Guardando..."
								: "💾 Guardar Borrador"}
						</button>
					</div>
				</div>

				{/* BANNER GLOBAL DE ERRORES */}
				{(totalErrors > 0 || errorMsg) && (
					<div
						id="form-error-banner"
						className="p-4 bg-red-100 border border-red-300 text-red-800 rounded-2xl flex items-start gap-3 shadow-sm"
					>
						<span className="text-xl">⚠️</span>
						<div>
							<h4 className="font-bold text-sm">
								Hay campos pendientes o con errores
							</h4>
							<p className="text-xs mt-0.5">
								Revisá las pestañas marcadas en rojo ({totalErrors}{" "}
								{totalErrors === 1 ? "campo observado" : "campos observados"}).
							</p>
							{errorMsg && (
								<p className="text-xs font-semibold mt-1">{errorMsg}</p>
							)}
						</div>
					</div>
				)}

				{/* BARRA DE PESTAÑAS */}
				<div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
					{TABS.map((tab) => {
						const isActive = activeTab === tab.id;
						const tabErrors = getTabErrorCount(tab.id);

						return (
							<button
								key={tab.id}
								type="button"
								onClick={() => setActiveTab(tab.id)}
								className={`flex-1 min-w-30 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
									isActive
										? "bg-white text-slate-900 shadow-sm border border-slate-200"
										: "text-slate-600 hover:bg-white/60 hover:text-slate-900"
								}`}
							>
								<span>{tab.icon}</span>
								<span>{tab.label}</span>
								{tabErrors > 0 ? (
									<span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-red-600 text-white rounded-full leading-none">
										{tabErrors}
									</span>
								) : isTabComplete(tab.id) ? (
									<span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
										<Check className="w-3 h-3" strokeWidth={3} />
									</span>
								) : null}
							</button>
						);
					})}
				</div>

				{/* PANEL 1: COMERCIAL */}
				<div className={activeTab === "comercial" ? "block" : "hidden"}>
					<ComercialSection
						mercados={mercados}
						subtiposDisponibles={cascades.subtiposDisponibles}
						selectedMercadoId={cascades.selectedMercadoId}
						setSelectedMercadoId={cascades.setSelectedMercadoId}
						agentes={agentes}
						propietarios={propietarios}
						colegas={colegas}
						isPending={cascades.isPending}
					/>
				</div>

				{/* PANEL 2: UBICACIÓN */}
				<div className={activeTab === "ubicacion" ? "block" : "hidden"}>
					<LocationSection
						zonasPadre={zonasPadre}
						partidosDisponibles={cascades.partidosDisponibles}
						localidadesDisponibles={cascades.localidadesDisponibles}
						selectedRegionId={cascades.selectedRegionId}
						setSelectedRegionId={cascades.setSelectedRegionId}
						selectedPartidoId={cascades.selectedPartidoId}
						setSelectedPartidoId={cascades.setSelectedPartidoId}
						parquesIniciales={parques}
						isPending={cascades.isPending}
					/>
				</div>

				{/* PANEL 3: TÉCNICA */}
				<div className={activeTab === "tecnica" ? "block" : "hidden"}>
					{mercadoSlugActual ? (
						<DynamicFeaturesSection mercadoSlugActual={mercadoSlugActual} />
					) : (
						<div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
							<p className="text-sm font-bold text-slate-700">
								Primero elegí un Mercado Principal en la pestaña Comercial
							</p>
							<p className="text-xs text-slate-500">
								Las especificaciones técnicas se adaptan automáticamente
								(Industrial, Comercial, Residencial, etc.).
							</p>
							<button
								type="button"
								onClick={() => setActiveTab("comercial")}
								className="px-4 py-2 text-xs font-bold bg-brand-orange text-white rounded-xl hover:bg-orange-600 transition cursor-pointer"
							>
								Ir a Comercial →
							</button>
						</div>
					)}
				</div>

				{/* PANEL 4: MULTIMEDIA */}
				<div className={activeTab === "multimedia" ? "block" : "hidden"}>
					<MultimediaSection propertyId={folderId} />
				</div>

				{/* PANEL 5: SEO Y ESTADO */}
				<div className={activeTab === "seo" ? "block" : "hidden"}>
					<StatusSection />
				</div>

				{/* FOOTER CON NAVEGACIÓN + GUARDAR */}
				<div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-3 pt-2">
					<button
						type="button"
						disabled={isSubmitting || actionType !== null}
						onClick={handleSaveAsDraft}
						className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl transition cursor-pointer disabled:opacity-50"
					>
						{actionType === "draft" ? "💾 Guardando..." : "💾 Guardar Borrador"}
					</button>

					<div className="flex items-center gap-2 w-full sm:w-auto justify-end">
						<button
							type="button"
							disabled={isFirstTab}
							onClick={() => setActiveTab(TABS[currentTabIndex - 1].id)}
							className="px-4 py-2.5 text-xs font-bold bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
						>
							← Anterior
						</button>

						{!isLastTab ? (
							<button
								type="button"
								onClick={() => setActiveTab(TABS[currentTabIndex + 1].id)}
								className="px-5 py-2.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition cursor-pointer"
							>
								Siguiente →
							</button>
						) : (
							<button
								type="submit"
								disabled={isSubmitting || actionType !== null}
								className="px-6 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition shadow-md cursor-pointer disabled:opacity-50"
							>
								{actionType === "publish"
									? "🌐 Publicando..."
									: "🌐 Publicar Propiedad"}
							</button>
						)}
					</div>
				</div>
			</form>
		</FormProvider>
	);
}
