'use client';

import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { ZonaModal } from '@/features/catalogos';
import { getSelectClass } from '../../utils/form-utils';
import type { PropertyFormValues } from '@/features/admin/form/schemas/property-schema';
import type { ZonaServer } from '@/types/server-data';

interface StandaloneZonaCascadeProps {
  isMapConfirmed: boolean;
  isPending: boolean;
  zonasPadre: ZonaServer[];
  partidosDisponibles: ZonaServer[];
  localidadesDisponibles: ZonaServer[];
  selectedRegionId: number;
  setSelectedRegionId: (id: number) => void;
  selectedPartidoId: number;
  setSelectedPartidoId: (id: number) => void;
  onRegionCreated: (nueva: ZonaServer) => void;
}

export function StandaloneZonaCascade({
  isMapConfirmed,
  isPending,
  zonasPadre,
  partidosDisponibles,
  localidadesDisponibles,
  selectedRegionId,
  setSelectedRegionId,
  selectedPartidoId,
  setSelectedPartidoId,
  onRegionCreated,
}: StandaloneZonaCascadeProps) {
  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext<PropertyFormValues>();

  // Copias locales para sumar rápido un partido/localidad recién creado desde el modal
  const [extraPartidos, setExtraPartidos] = useState<ZonaServer[]>([]);
  const [extraLocalidades, setExtraLocalidades] = useState<ZonaServer[]>([]);

  const [zonaModalConfig, setZonaModalConfig] = useState<{
    isOpen: boolean;
    tipo: 'region' | 'partido' | 'localidad';
    padreId?: number | null;
  }>({ isOpen: false, tipo: 'region' });

  const partidos = partidosDisponibles.length > 0 ? partidosDisponibles : extraPartidos;
  const localidades = localidadesDisponibles.length > 0 ? localidadesDisponibles : extraLocalidades;

  return (
    <>
      <div
        className={`grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border transition-all ${
          isMapConfirmed
            ? 'bg-slate-100/70 border-slate-200'
            : 'bg-slate-100/40 border-slate-200 opacity-50 pointer-events-none'
        }`}
      >
        {/* REGIÓN */}
        <div>
          <div className="flex justify-between items-center">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
              Región Principal <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => setZonaModalConfig({ isOpen: true, tipo: 'region', padreId: null })}
              className="text-[10px] font-bold text-brand-orange hover:underline bg-white px-1.5 py-0.5 rounded border border-slate-200"
            >
              ➕ Nueva
            </button>
          </div>
          <select
            value={selectedRegionId}
            disabled={!isMapConfirmed}
            onChange={(e) => {
              setSelectedRegionId(Number(e.target.value));
              setSelectedPartidoId(0);
              setValue('zonaId', 0);
            }}
            className={getSelectClass(false)}
          >
            <option value={0}>Seleccionar Región...</option>
            {zonasPadre.map((z) => (
              <option key={z.id} value={z.id}>
                {z.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* PARTIDO */}
        <div>
          <div className="flex justify-between items-center">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
              Partido / Comuna <span className="text-red-500">*</span>
            </label>
            {selectedRegionId > 0 && (
              <button
                type="button"
                onClick={() =>
                  setZonaModalConfig({ isOpen: true, tipo: 'partido', padreId: selectedRegionId })
                }
                className="text-[10px] font-bold text-brand-orange hover:underline bg-white px-1.5 py-0.5 rounded border border-slate-200"
              >
                ➕ Nuevo
              </button>
            )}
          </div>
          <select
            value={selectedPartidoId}
            disabled={!isMapConfirmed || !selectedRegionId || isPending}
            onChange={(e) => {
              setSelectedPartidoId(Number(e.target.value));
              setValue('zonaId', 0);
            }}
            className={getSelectClass(false)}
          >
            <option value={0}>
              {!selectedRegionId
                ? '👈 Elija Región'
                : isPending
                ? 'Cargando...'
                : 'Seleccionar Partido...'}
            </option>
            {partidos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* LOCALIDAD */}
        <div>
          <div className="flex justify-between items-center">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
              Localidad Específica <span className="text-red-500">*</span>
            </label>
            {selectedPartidoId > 0 && (
              <button
                type="button"
                onClick={() =>
                  setZonaModalConfig({ isOpen: true, tipo: 'localidad', padreId: selectedPartidoId })
                }
                className="text-[10px] font-bold text-brand-orange hover:underline bg-white px-1.5 py-0.5 rounded border border-slate-200"
              >
                ➕ Nueva
              </button>
            )}
          </div>
          <select
            {...register('zonaId', { valueAsNumber: true })}
            disabled={!isMapConfirmed || !selectedPartidoId || isPending}
            className={getSelectClass(!!errors.zonaId)}
          >
            <option value={0}>
              {!selectedPartidoId
                ? '👈 Elija Partido'
                : isPending
                ? 'Cargando...'
                : 'Seleccionar Localidad...'}
            </option>
            {localidades.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.nombre}
              </option>
            ))}
          </select>
          {errors.zonaId && (
            <span className="text-xs font-semibold text-red-500 mt-1 block">
              ❌ {errors.zonaId.message}
            </span>
          )}
        </div>
      </div>

      {/* MODAL PARA CREAR REGIÓN / PARTIDO / LOCALIDAD */}
      <ZonaModal
        isOpen={zonaModalConfig.isOpen}
        tipo={zonaModalConfig.tipo}
        padreId={zonaModalConfig.padreId}
        onClose={() => setZonaModalConfig((prev) => ({ ...prev, isOpen: false }))}
        onCreated={(nueva) => {
          const nuevaZona = nueva as unknown as ZonaServer;
          if (zonaModalConfig.tipo === 'region') {
            onRegionCreated(nuevaZona);
            setSelectedRegionId(nueva.id);
            setExtraPartidos([]);
            setExtraLocalidades([]);
            setSelectedPartidoId(0);
            setValue('zonaId', 0);
          } else if (zonaModalConfig.tipo === 'partido') {
            setExtraPartidos((prev) => [...prev, nuevaZona]);
            setSelectedPartidoId(nueva.id);
            setExtraLocalidades([]);
            setValue('zonaId', 0);
          } else if (zonaModalConfig.tipo === 'localidad') {
            setExtraLocalidades((prev) => [...prev, nuevaZona]);
            setValue('zonaId', nueva.id, {
              shouldValidate: true,
              shouldDirty: true,
              shouldTouch: true,
            });
          }
        }}
      />
    </>
  );
}