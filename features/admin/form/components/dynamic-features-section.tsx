"use client";

import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Plus, X } from "lucide-react";
import { CARACTERISTICAS_CATALOGO } from "@/types/caracteristicas";
import {
	FeatureLineIcon,
	CUSTOM_LUCIDE_ICONS,
} from "@/components/ui/feature-icon-mapper"; // 👈 Ajustá esta ruta a la tuya
import type { PropertyFormValues } from "../schemas/property-schema";

interface CustomFeatureItem {
	label: string;
	icon: string;
	custom: boolean;
}

export function DynamicFeaturesSection({
	mercadoSlugActual,
}: {
	mercadoSlugActual: string;
}) {
	const { getValues, setValue } = useFormContext<PropertyFormValues>();
	const [nuevoNombre, setNuevoNombre] = useState("");
	const [nuevoIconKey, setNuevoIconKey] = useState<string>("pisoHormigon");
	const [showIconPicker, setShowIconPicker] = useState(false);

	const caracteristicas = (useWatch<PropertyFormValues>({
		name: "caracteristicas",
	}) || {}) as Record<string, any>;

	const caracteristicasFiltradas = CARACTERISTICAS_CATALOGO.filter((item) =>
		item.mercados.includes(mercadoSlugActual as any),
	);

	const handleToggleBoolean = (e: React.MouseEvent, key: string) => {
		e.preventDefault();
		const current = { ...(getValues("caracteristicas") || {}) };
		if (current[key]) {
			delete current[key];
		} else {
			current[key] = true;
		}
		setValue("caracteristicas", current, { shouldDirty: true });
	};

	const handleValueChange = (key: string, val: any) => {
		const current = { ...(getValues("caracteristicas") || {}) };
		if (val === "" || val === null || val === undefined) {
			delete current[key];
		} else {
			current[key] = val;
		}
		setValue("caracteristicas", current, { shouldDirty: true });
	};

	const handleHybridChange = (
		key: string,
		field: "activo" | "modo" | "valor",
		val: any,
		defaultUnit = "cant",
	) => {
		const current = { ...(getValues("caracteristicas") || {}) };
		const prev = current[key];

		if (field === "activo") {
			if (!val) {
				delete current[key];
			} else {
				// true limpio: indica "Sí, tiene" sin obligar a cargar cantidad ni m²
				current[key] = true;
			}
		} else if (field === "valor") {
			if (val === "" || val === null || val === undefined) {
				// Si borra el número, mantiene activo el campo como booleano (true)
				current[key] = true;
			} else {
				const modoPrev =
					typeof prev === "object" ? prev?.modo || defaultUnit : defaultUnit;
				current[key] = { modo: modoPrev, valor: val };
			}
		} else if (field === "modo") {
			const valorPrev = typeof prev === "object" ? (prev?.valor ?? "") : "";
			current[key] = valorPrev !== "" ? { modo: val, valor: valorPrev } : true;
		}

		setValue("caracteristicas", current, { shouldDirty: true });
	};

	const handleAgregarCustom = () => {
		if (!nuevoNombre.trim()) return;

		const current = { ...(getValues("caracteristicas") || {}) };
		const customKey = `custom_${Date.now()}`;

		current[customKey] = {
			label: nuevoNombre.trim(),
			icon: nuevoIconKey,
			custom: true,
		};

		setValue("caracteristicas", current, { shouldDirty: true });
		setNuevoNombre("");
		setShowIconPicker(false);
	};

	const handleEliminarCustom = (key: string) => {
		const current = { ...(getValues("caracteristicas") || {}) };
		delete current[key];
		setValue("caracteristicas", current, { shouldDirty: true });
	};

	const customItems = Object.entries(caracteristicas).filter(
		([, val]) =>
			typeof val === "object" &&
			val !== null &&
			(val as CustomFeatureItem).custom === true,
	) as [string, CustomFeatureItem][];

	return (
		<div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
			<div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
				<h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
					Especificaciones de {mercadoSlugActual}
				</h2>
				<span className="text-[11px] font-medium text-slate-500">
					{caracteristicasFiltradas.length} disponibles
				</span>
			</div>

			{/* GRILLA COMPACTA */}
			<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
				{caracteristicasFiltradas.map((item) => {
					const rawVal = caracteristicas[item.key];

					// SELECT (ej: Potencia Eléctrica, Categoría Industrial)
					if (item.tipoInput === "select") {
						return (
							<div
								key={item.key}
								className={`p-2 rounded-xl border space-y-1 transition-colors ${
									rawVal
										? "bg-slate-50 border-slate-400"
										: "bg-white border-slate-200"
								}`}
							>
								<label className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5 truncate">
									<FeatureLineIcon
										featureKey={item.key}
										rawEmoji={item.icon}
										className="w-3.5 h-3.5 text-slate-500 shrink-0"
									/>
									<span className="truncate">{item.label}</span>
								</label>
								<select
									value={typeof rawVal === "string" ? rawVal : ""}
									onChange={(e) => handleValueChange(item.key, e.target.value)}
									className="w-full text-[11px] p-1 bg-white border border-slate-300 rounded-lg font-medium text-slate-800 outline-none focus:border-slate-500"
								>
									<option value="">No especifica</option>
									{item.opcionesSelect?.map((op) => (
										<option key={op.value} value={op.value}>
											{op.label}
										</option>
									))}
								</select>
							</div>
						);
					}

					// HÍBRIDO (Oficinas, Baños: checkbox = "Sí", valor y unidad opcionales)
					if (item.tipoInput === "boolean_or_value") {
						const isChecked = Boolean(rawVal);
						const defaultUnit = item.unidadesDisponibles?.[0]?.value || "cant";
						const modoActual =
							typeof rawVal === "object"
								? rawVal?.modo || defaultUnit
								: defaultUnit;
						const valorActual =
							typeof rawVal === "object"
								? (rawVal?.valor ?? "")
								: typeof rawVal === "number"
									? rawVal
									: "";

						return (
							<div
								key={item.key}
								className={`p-2 rounded-xl border transition-colors ${
									isChecked
										? "bg-orange-50/60 border-brand-orange"
										: "bg-white border-slate-200 hover:bg-slate-50"
								}`}
							>
								<label className="text-[11px] font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer">
									<input
										type="checkbox"
										checked={isChecked}
										onChange={(e) =>
											handleHybridChange(
												item.key,
												"activo",
												e.target.checked,
												defaultUnit,
											)
										}
										className="w-3.5 h-3.5 accent-brand-orange rounded cursor-pointer shrink-0"
									/>
									<FeatureLineIcon
										featureKey={item.key}
										rawEmoji={item.icon}
										className="w-3.5 h-3.5 text-slate-600 shrink-0"
									/>
									<span className="truncate">{item.label}</span>
								</label>

								{isChecked && (
									<div className="flex items-center gap-1 mt-1.5">
										<input
											type="number"
											placeholder="Opcional"
											value={valorActual}
											onChange={(e) =>
												handleHybridChange(
													item.key,
													"valor",
													e.target.value,
													defaultUnit,
												)
											}
											className="w-1/2 text-[11px] px-1.5 py-1 bg-white border border-slate-300 rounded-md font-medium text-slate-800 outline-none focus:border-brand-orange"
										/>
										<select
											value={modoActual}
											onChange={(e) =>
												handleHybridChange(
													item.key,
													"modo",
													e.target.value,
													defaultUnit,
												)
											}
											className="w-1/2 text-[11px] px-1 py-1 bg-white border border-slate-300 rounded-md text-slate-700 outline-none focus:border-brand-orange"
										>
											{item.unidadesDisponibles?.map((u) => (
												<option key={u.value} value={u.value}>
													{u.label === "Superficie (m²)" ? "m²" : "Cant."}
												</option>
											))}
										</select>
									</div>
								)}
							</div>
						);
					}

					// NUMÉRICO (Altura, Dormitorios, Cocheras)
					if (item.tipoInput === "number") {
						return (
							<div
								key={item.key}
								className={`p-2 rounded-xl border space-y-1 transition-colors ${
									rawVal
										? "bg-slate-50 border-slate-400"
										: "bg-white border-slate-200"
								}`}
							>
								<label className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5 truncate">
									<FeatureLineIcon
										featureKey={item.key}
										rawEmoji={item.icon}
										className="w-3.5 h-3.5 text-slate-500 shrink-0"
									/>
									<span className="truncate">{item.label}</span>
								</label>
								<input
									type="number"
									placeholder="—"
									value={
										typeof rawVal === "number" || typeof rawVal === "string"
											? rawVal
											: ""
									}
									onChange={(e) => handleValueChange(item.key, e.target.value)}
									className="w-full text-[11px] px-2 py-1 bg-white border border-slate-300 rounded-lg font-medium text-slate-800 outline-none focus:border-slate-500"
								/>
							</div>
						);
					}

					// TOGGLE BOOLEANO
					const isSelected = Boolean(rawVal);
					return (
						<button
							key={item.key}
							type="button"
							onClick={(e) => handleToggleBoolean(e, item.key)}
							className={`flex items-center gap-1.5 px-2.5 py-2 text-[11px] rounded-xl border transition-colors text-left cursor-pointer ${
								isSelected
									? "bg-orange-50/70 border-brand-orange text-slate-900 font-semibold"
									: "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
							}`}
						>
							<FeatureLineIcon
								featureKey={item.key}
								rawEmoji={item.icon}
								className={`w-3.5 h-3.5 shrink-0 ${
									isSelected ? "text-brand-orange" : "text-slate-400"
								}`}
							/>
							<span className="truncate">{item.label}</span>
						</button>
					);
				})}
			</div>

			{/* CARACTERÍSTICA PERSONALIZADA (COMPACTA Y SOBRIA) */}
			{/* CARACTERÍSTICA PERSONALIZADA CON SELECTOR DE ÍCONOS LUCIDE */}
			<div className="pt-3 border-t border-slate-100 space-y-2.5">
				<span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
					Agregar característica personalizada
				</span>

				<div className="flex items-center gap-2 relative">
					{/* BOTÓN + POPOVER DE ÍCONOS */}
					<div className="relative">
						<button
							type="button"
							onClick={() => setShowIconPicker((prev) => !prev)}
							title="Elegir ícono"
							className="w-10 h-9 flex items-center justify-center bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl transition cursor-pointer"
						>
							<FeatureLineIcon
								featureKey={nuevoIconKey}
								className="w-4 h-4 text-slate-700"
							/>
						</button>

						{showIconPicker && (
							<div className="absolute bottom-11 left-0 z-50 bg-white border border-slate-200 rounded-2xl shadow-xl p-2.5 w-60 space-y-2">
								<div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
									<span className="text-[11px] font-bold text-slate-700">
										Elegí un ícono
									</span>
									<button
										type="button"
										onClick={() => setShowIconPicker(false)}
										className="text-slate-400 hover:text-slate-600 cursor-pointer"
									>
										<X className="w-3.5 h-3.5" />
									</button>
								</div>

								<div className="grid grid-cols-5 gap-1">
									{CUSTOM_LUCIDE_ICONS.map(({ key, label, Icon }) => (
										<button
											key={key}
											type="button"
											title={label}
											onClick={() => {
												setNuevoIconKey(key);
												setShowIconPicker(false);
											}}
											className={`p-2 rounded-lg flex items-center justify-center transition cursor-pointer ${
												nuevoIconKey === key
													? "bg-orange-50 text-brand-orange ring-1 ring-brand-orange"
													: "text-slate-600 hover:bg-slate-100"
											}`}
										>
											<Icon className="w-4 h-4" strokeWidth={1.9} />
										</button>
									))}
								</div>
							</div>
						)}
					</div>

					<input
						type="text"
						placeholder="Ej: Piso de Hormigón H30, Desagües pluviales..."
						value={nuevoNombre}
						onChange={(e) => setNuevoNombre(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.preventDefault();
								handleAgregarCustom();
							}
						}}
						className="flex-1 text-xs px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-xl outline-none focus:border-slate-500"
					/>

					<button
						type="button"
						onClick={handleAgregarCustom}
						className="inline-flex items-center gap-1 px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl transition cursor-pointer whitespace-nowrap"
					>
						<Plus className="w-3.5 h-3.5" /> Agregar
					</button>
				</div>

				{customItems.length > 0 && (
					<div className="flex flex-wrap gap-1.5">
						{customItems.map(([key, item]) => (
							<span
								key={key}
								className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-300 text-slate-800 text-[11px] font-medium rounded-lg"
							>
								<FeatureLineIcon
									featureKey={key}
									rawEmoji={item.icon}
									className="w-3.5 h-3.5 text-slate-500"
								/>
								<span>{item.label}</span>
								<button
									type="button"
									onClick={() => handleEliminarCustom(key)}
									className="text-slate-400 hover:text-red-600 cursor-pointer"
									aria-label="Eliminar característica"
								>
									<X className="w-3 h-3" />
								</button>
							</span>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
