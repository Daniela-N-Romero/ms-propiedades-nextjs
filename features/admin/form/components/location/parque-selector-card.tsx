'use client';

import { useMemo, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { EntityCombobox, type ComboboxOption } from '@/components/ui/entity-combobox';
import { ParqueIndustrialModal } from '@/features/catalogos';
import type { PropertyFormValues } from '@/features/admin/form/schemas/property-schema';
import type { ParqueIndustrialServer, ZonaServer } from '@/types/server-data';

interface ParqueSelectorCardProps {
  listaParques: ParqueIndustrialServer[];
  parqueSeleccionado: ParqueIndustrialServer | null;
  zonasPadre: ZonaServer[];
  currentLat: number;
  currentLng: number;
  currentZonaId: number;
  onSelectParque: (parque: ParqueIndustrialServer | null) => void;
  onParqueSaved: (parque: ParqueIndustrialServer) => void;
}

export function ParqueSelectorCard({
  listaParques,
  parqueSeleccionado,
  zonasPadre,
  currentLat,
  currentLng,
  currentZonaId,
  onSelectParque,
  onParqueSaved,
}: ParqueSelectorCardProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext<PropertyFormValues>();

  const [parqueModal, setParqueModal] = useState<{
    isOpen: boolean;
    editing: ParqueIndustrialServer | null;
  }>({ isOpen: false, editing: null });

  // Adaptamos los parques al formato que espera <EntityCombobox />
  const opcionesParques: ComboboxOption[] = useMemo(
    () =>
      listaParques.map((p) => ({
        id: p.id,
        label: p.nombre,
        sublabel: [p.zona?.nombre, p.direccionAcceso].filter(Boolean).join(' · ') || undefined,
        searchKeywords: p.conectividad ?? undefined,
      })),
    [listaParques]
  );

  return (
    <div className="space-y-3">
      {/* COMBOBOX BUSCABLE DE PARQUES */}
      <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-100 space-y-2">
        <Controller
          name="parqueIndustrialId"
          control={control}
          render={({ field }) => (
            <EntityCombobox
              label="Seleccioná el Parque / Polo Industrial"
              placeholder="Buscar parque industrial por nombre o localidad..."
              emptyMessage="No se encontró el parque industrial"
              options={opcionesParques}
              value={field.value ?? null}
              onChange={(val) => {
                const numVal = val ? Number(val) : null;
                field.onChange(numVal);

                const found = numVal ? listaParques.find((p) => p.id === numVal) ?? null : null;
                onSelectParque(found);
              }}
              onCreateNew={() => setParqueModal({ isOpen: true, editing: null })}
              createNewLabel="+ Nuevo Parque"
              onEditSelected={() => setParqueModal({ isOpen: true, editing: parqueSeleccionado })}
              editSelectedLabel="Editar Parque"
              error={errors.parqueIndustrialId?.message as string | undefined}
            />
          )}
        />
      </div>

      {/* RESUMEN SOLO LECTURA (evita tocar la cascada y generar inconsistencias) */}
      {parqueSeleccionado &&
        (parqueSeleccionado.zona ? (
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                Ubicación heredada del Parque Industrial
              </span>
              <button
                type="button"
                onClick={() => setParqueModal({ isOpen: true, editing: parqueSeleccionado })}
                className="text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
              >
                ✏️ Editar parque
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-800">
              {[
                parqueSeleccionado.zona.padre?.padre?.nombre,
                parqueSeleccionado.zona.padre?.nombre,
                parqueSeleccionado.zona.nombre,
              ]
                .filter(Boolean)
                .join(' → ')}
            </p>
            {parqueSeleccionado.direccionAcceso && (
              <p className="text-[11px] text-slate-600">
                <strong>Acceso:</strong> {parqueSeleccionado.direccionAcceso}
              </p>
            )}
            {parqueSeleccionado.conectividad && (
              <p className="text-[11px] text-slate-600">
                <strong>Conectividad:</strong> {parqueSeleccionado.conectividad}
              </p>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-medium text-amber-900">
              ⚠️ <strong>{parqueSeleccionado.nombre}</strong> todavía no tiene localidad cargada.
              Completá sus datos para evitar inconsistencias.
            </p>
            <button
              type="button"
              onClick={() => setParqueModal({ isOpen: true, editing: parqueSeleccionado })}
              className="px-3 py-1.5 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shrink-0 cursor-pointer"
            >
              Completar datos del parque
            </button>
          </div>
        ))}

      {/* MODAL DE ALTA / EDICIÓN DE PARQUE */}
      <ParqueIndustrialModal
        isOpen={parqueModal.isOpen}
        initialData={parqueModal.editing}
        zonasPadre={zonasPadre}
        defaultCoords={{ lat: currentLat, lng: currentLng }}
        defaultZonaId={currentZonaId}
        onClose={() => setParqueModal({ isOpen: false, editing: null })}
        onSaved={onParqueSaved}
      />
    </div>
  );
}