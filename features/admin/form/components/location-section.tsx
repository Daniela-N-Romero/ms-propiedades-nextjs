'use client';

import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { getInputClass } from '../utils/form-utils';
import { LocationPicker } from './location/location-picker';
import { ParqueSelectorCard } from './location/parque-selector-card';
import { StandaloneZonaCascade } from './location/standalone-zona-cascade';
import type { PropertyFormValues } from '@/features/admin/form/schemas/property-schema';
import type { ZonaServer, ParqueIndustrialServer } from '@/types/server-data';

interface LocationSectionProps {
  zonasPadre: ZonaServer[];
  partidosDisponibles: ZonaServer[];
  localidadesDisponibles: ZonaServer[];
  selectedRegionId: number;
  setSelectedRegionId: (id: number) => void;
  selectedPartidoId: number;
  setSelectedPartidoId: (id: number) => void;
  parquesIniciales?: ParqueIndustrialServer[];
  isPending: boolean;
}

type LocationMode = 'none' | 'parque' | 'standalone';

export function LocationSection({
  zonasPadre,
  partidosDisponibles,
  localidadesDisponibles,
  selectedRegionId,
  setSelectedRegionId,
  selectedPartidoId,
  setSelectedPartidoId,
  parquesIniciales = [],
  isPending,
}: LocationSectionProps) {
  const {
    register,
    control,
    setValue,
    getValues,
    clearErrors,
    formState: { errors },
  } = useFormContext<PropertyFormValues>();

  // Valores reactivos del formulario
  const currentLat = useWatch({ control, name: 'latitud' }) ?? -34.78;
  const currentLng = useWatch({ control, name: 'longitud' }) ?? -58.28;
  const isMapConfirmed = useWatch({ control, name: 'isMapConfirmed' }) ?? false;
  const parqueIndustrialIdValue = useWatch({ control, name: 'parqueIndustrialId' });
  const currentZonaId = useWatch({ control, name: 'zonaId' }) ?? 0;

  // Catálogos locales que se actualizan si se crea/edita una región o parque en vivo
  const [listaRegiones, setListaRegiones] = useState<ZonaServer[]>(zonasPadre);
  const [listaParques, setListaParques] = useState<ParqueIndustrialServer[]>(parquesIniciales);

  // Modo guiado: en edición detecta solo si ya tenía parque o zona cargada
  const [locationMode, setLocationMode] = useState<LocationMode>(() => {
    if (parqueIndustrialIdValue) return 'parque';
    if (currentZonaId > 0) return 'standalone';
    return 'none';
  });

  const parqueSeleccionado =
    listaParques.find((p) => p.id === Number(parqueIndustrialIdValue)) ?? null;

  /**
   * Copia al formulario los datos del Parque Industrial elegido:
   * coordenadas, dirección sugerida y zonaId.
   */
  const applyParqueDefaults = (parque: ParqueIndustrialServer) => {
    if (parque.latitud && parque.longitud) {
      setValue('latitud', Number(parque.latitud), { shouldValidate: true, shouldDirty: true });
      setValue('longitud', Number(parque.longitud), { shouldValidate: true, shouldDirty: true });
      setValue('isMapConfirmed', true, { shouldValidate: true, shouldDirty: true });
      clearErrors('isMapConfirmed');
    }

    if (!getValues('direccionPersonalizada')?.trim() && parque.direccionAcceso) {
      setValue('direccionPersonalizada', `${parque.direccionAcceso} - ${parque.nombre}`, {
        shouldDirty: true,
      });
    }

    if (parque.zona) {
      const localidad = parque.zona;
      const partido = localidad.padre;
      const regionId = partido?.padreId ?? partido?.id ?? null;

      if (regionId) setSelectedRegionId(regionId);
      if (partido?.id && partido.padreId) setSelectedPartidoId(partido.id);

      setValue('zonaId', localidad.id, { shouldValidate: true, shouldDirty: true });
      clearErrors('zonaId');
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
      {/* TÍTULO */}
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-orange-100 text-brand-orange font-bold text-sm">
          2
        </span>
        <h2 className="text-base font-bold text-slate-900">Ubicación y Localización</h2>
      </div>

      {/* PASO 1: PREGUNTA INICIAL OBLIGATORIA (DEFINE EL RECORRIDO) */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
          ¿La propiedad está dentro de un Parque Industrial?
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setLocationMode('parque')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              locationMode === 'parque'
                ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200 text-blue-950'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <span className="block text-xs font-bold">🏭 Sí, en Parque Industrial</span>
            <span className="block text-[11px] opacity-80 mt-0.5">
              Hereda zona, acceso y coordenadas base del parque.
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLocationMode('standalone');
              setValue('parqueIndustrialId', null, { shouldDirty: true });
            }}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              locationMode === 'standalone'
                ? 'border-brand-orange bg-orange-50 ring-2 ring-orange-200 text-slate-900'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <span className="block text-xs font-bold">📍 No, es independiente</span>
            <span className="block text-[11px] opacity-80 mt-0.5">
              Marcá el pin en el mapa y elegí Región, Partido y Localidad.
            </span>
          </button>
        </div>
      </div>

      {/* CAMINO A: PARQUE INDUSTRIAL */}
      {locationMode === 'parque' && (
        <ParqueSelectorCard
          listaParques={listaParques}
          parqueSeleccionado={parqueSeleccionado}
          zonasPadre={listaRegiones}
          currentLat={currentLat}
          currentLng={currentLng}
          currentZonaId={currentZonaId}
          onSelectParque={(parque) => {
            if (parque) applyParqueDefaults(parque);
          }}
          onParqueSaved={(guardado) => {
            setListaParques((prev) => {
              const exists = prev.some((item) => item.id === guardado.id);
              return exists
                ? prev.map((item) => (item.id === guardado.id ? guardado : item))
                : [...prev, guardado];
            });
            setValue('parqueIndustrialId', guardado.id, {
              shouldValidate: true,
              shouldDirty: true,
            });
            applyParqueDefaults(guardado);
          }}
        />
      )}

      {/* MAPA (VISIBLE CUANDO YA SE ELIGIÓ UN MODO) */}
      {locationMode !== 'none' && (
        <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
            Geolocalización en el Mapa <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-slate-500">
            {locationMode === 'parque'
              ? 'Mapa centrado en el parque. Podés arrastrar el pin si querés señalar el lote exacto.'
              : 'Arrastrá el marcador sobre la parcela o dirección correcta antes de elegir la localidad.'}
          </p>

          <LocationPicker
            latitud={currentLat}
            longitud={currentLng}
            onChangeLocation={(newLat, newLng) => {
              setValue('latitud', newLat, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              });
              setValue('longitud', newLng, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              });
            }}
          />

          {/* EL CHECKBOX SOLO TIENE SENTIDO EN PROPIEDADES INDEPENDIENTES */}
          {locationMode === 'standalone' && (
            <div className="space-y-1 mt-2">
              <label
                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  errors.isMapConfirmed
                    ? 'bg-red-50 border-red-500 ring-1 ring-red-300'
                    : 'bg-white border-slate-300 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  {...register('isMapConfirmed')}
                  checked={Boolean(isMapConfirmed)}
                  onChange={(e) => {
                    setValue('isMapConfirmed', e.target.checked, {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true,
                    });
                  }}
                  className="w-5 h-5 accent-emerald-600 rounded cursor-pointer shrink-0"
                />
                <span className="text-xs font-bold text-slate-800 select-none">
                  📍 Confirmo que el marcador en el mapa está ubicado en la posición correcta{' '}
                  <span className="text-red-500">*</span>
                </span>
              </label>

              {errors.isMapConfirmed && (
                <span className="text-xs font-semibold text-red-500 block pl-1">
                  ❌ {errors.isMapConfirmed.message as string}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* CAMINO B: CASCADA DE ZONAS (SOLO PARA INDEPENDIENTES) */}
      {locationMode === 'standalone' && (
        <StandaloneZonaCascade
          isMapConfirmed={Boolean(isMapConfirmed)}
          isPending={isPending}
          zonasPadre={listaRegiones}
          partidosDisponibles={partidosDisponibles}
          localidadesDisponibles={localidadesDisponibles}
          selectedRegionId={selectedRegionId}
          setSelectedRegionId={setSelectedRegionId}
          selectedPartidoId={selectedPartidoId}
          setSelectedPartidoId={setSelectedPartidoId}
          onRegionCreated={(nueva) => setListaRegiones((prev) => [...prev, nueva])}
        />
      )}

      {/* DIRECCIÓN DE REFERENCIA */}
      {locationMode !== 'none' && (
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Dirección / Referencia Comercial
          </label>
          <p className="text-xs text-slate-500 mb-1">
            Esta será la dirección que se mostrará al público.
          </p>
          <input
            {...register('direccionPersonalizada')}
            placeholder="Ej: Colectora Au. Bs As - La Plata Km 38, Parque Industrial Hudson"
            className={getInputClass(!!errors.direccionPersonalizada)}
          />
        </div>
      )}
    </div>
  );
}