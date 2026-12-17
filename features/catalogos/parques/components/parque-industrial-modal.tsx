'use client';

import { createPortal } from 'react-dom';
import { useParqueModal } from '../hooks/use-parque-modal';
import { usePropertyCascades } from '@/features/admin/form/hooks/use-property-cascades';
import type { ZonaServer, ParqueIndustrialServer } from '@/types/server-data';
import { LocationPicker } from '@/features/admin/form/components/location/location-picker';

interface ParqueIndustrialModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: ParqueIndustrialServer | null;
  zonasPadre?: ZonaServer[];
  defaultCoords?: { lat?: number | null; lng?: number | null };
  defaultZonaId?: number | null;
  onSaved: (parque: ParqueIndustrialServer) => void;
}


export function ParqueIndustrialModal({ isOpen, ...props }: ParqueIndustrialModalProps) {
  if (!isOpen || typeof document === 'undefined') return null;

  return (
    <ParqueModalContent
      key={props.initialData?.id ?? 'new'}
      onClose={props.onClose}
      initialData={props.initialData}
      onSaved={props.onSaved}
    />
  );
}


 function ParqueModalContent({
  onClose,
  initialData,
  zonasPadre = [],
  defaultCoords,
  defaultZonaId,
  onSaved,
}: Omit<ParqueIndustrialModalProps, 'isOpen'>) {
  const { form, handleChange, isSubmitting, error, handleSubmit } = useParqueModal(
    initialData,
    defaultCoords,
    defaultZonaId,
    onClose,
    onSaved
  );

  const zona = initialData?.zona;
  const partido = zona?.padre;
  const regionInicialId = partido?.padreId ?? partido?.id ?? 0;
  const partidoInicialId = partido?.padreId ? partido.id : 0;

  // Reutilizamos la misma cascada del formulario principal
  const cascades = usePropertyCascades({
    regionInicialId,
    partidoInicialId,
  });

  const isEditing = Boolean(initialData?.id);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* HEADER */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <h3 className="font-spartan font-bold text-base">
            {isEditing ? '✏️ Editar Parque Industrial' : '🏭 Nuevo Parque Industrial'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white font-bold text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* FORMULARIO */}
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 text-xs max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl font-semibold">
              ⚠️ {error}
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Nombre del Parque / Polo Industrial <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Ej: Parque Industrial Burzaco (SIPAB)"
              value={form.nombre}
              onChange={(e) => handleChange('nombre', e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-brand-dark bg-slate-50 focus:bg-white"
            />
          </div>

          {/* CASCADA DE UBICACIÓN (REUTILIZA usePropertyCascades) */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
            <span className="block font-bold text-slate-700">
              Ubicación del Parque <span className="text-red-500">*</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Región</label>
                <select
                  value={cascades.selectedRegionId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    cascades.setSelectedRegionId(id);
                    cascades.setSelectedPartidoId(0);
                    handleChange('zonaId', '');
                  }}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white outline-none focus:border-brand-dark"
                >
                  <option value={0}>Elegir...</option>
                  {zonasPadre.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Partido</label>
                <select
                  value={cascades.selectedPartidoId}
                  disabled={!cascades.selectedRegionId || cascades.isPending}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    cascades.setSelectedPartidoId(id);
                    handleChange('zonaId', '');
                  }}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white outline-none focus:border-brand-dark disabled:opacity-50"
                >
                  <option value={0}>
                    {!cascades.selectedRegionId
                      ? '← Región'
                      : cascades.isPending
                      ? 'Cargando...'
                      : 'Elegir...'}
                  </option>
                  {cascades.partidosDisponibles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Localidad</label>
                <select
                  value={form.zonaId}
                  disabled={!cascades.selectedPartidoId || cascades.isPending}
                  onChange={(e) => handleChange('zonaId', e.target.value)}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white outline-none focus:border-brand-dark disabled:opacity-50"
                >
                  <option value="">
                    {!cascades.selectedPartidoId
                      ? '← Partido'
                      : cascades.isPending
                      ? 'Cargando...'
                      : 'Elegir...'}
                  </option>
                  {cascades.localidadesDisponibles.map((loc) => (
                    <option key={loc.id} value={String(loc.id)}>
                      {loc.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Dirección de Acceso</label>
            <input
              type="text"
              placeholder="Ej: Ruta 4 Km 18 / Colectora Au. Ezeiza"
              value={form.direccionAcceso}
              onChange={(e) => handleChange('direccionAcceso', e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-brand-dark bg-slate-50 focus:bg-white"
            />
          </div>

          {/* COORDENADAS DEL ACCESO PRINCIPAL */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <span className="block font-bold text-slate-700">
              📍 Ubicación del Acceso Principal en el Mapa <span className="text-red-500">*</span>
            </span>
            <LocationPicker
              latitud={form.latitud ? Number(form.latitud) : -34.78}
              longitud={form.longitud ? Number(form.longitud) : -58.28}
              onChangeLocation={(lat, lng) => {
                handleChange('latitud', lat.toFixed(6));
                handleChange('longitud', lng.toFixed(6));
              }}
            />
          </div>

          {/* VALORES REFERENCIALES M2 (PARA PROPUESTAS ROI) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Alquiler Ref. (USD/m²)</label>
              <input
                type="number"
                step="any"
                placeholder="Ej: 6.5"
                value={form.alquilerM2Referencial}
                onChange={(e) => handleChange('alquilerM2Referencial', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tierra Ref. (USD/m²)</label>
              <input
                type="number"
                step="any"
                placeholder="Ej: 140"
                value={form.precioTierraM2Ref}
                onChange={(e) => handleChange('precioTierraM2Ref', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Conectividad y Accesos</label>
            <textarea
              rows={2}
              placeholder="Ej: Acceso directo por Autopista Bs As - La Plata, a 25 min de CABA y Puerto..."
              value={form.conectividad}
              onChange={(e) => handleChange('conectividad', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
            />
          </div>

          {/* PREVENTA */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-2">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-amber-950">
              <input
                type="checkbox"
                checked={form.esPreventa}
                onChange={(e) => handleChange('esPreventa', e.target.checked)}
                className="w-4 h-4 accent-amber-500"
              />
              Parque / Desarrollo en Preventa
            </label>

            {form.esPreventa && (
              <div>
                <label className="block text-[11px] font-bold text-amber-900 mb-1">
                  Fecha Estimada de Entrega
                </label>
                <input
                  type="date"
                  value={form.fechaEstimadaEntrega}
                  onChange={(e) => handleChange('fechaEstimadaEntrega', e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg"
                />
              </div>
            )}
          </div>

          {/* BOTONES */}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-brand-dark hover:bg-slate-800 text-white font-bold rounded-xl disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Crear Parque'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}