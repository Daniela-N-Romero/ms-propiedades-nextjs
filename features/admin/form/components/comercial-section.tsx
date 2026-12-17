'use client';

import { useState, useMemo } from 'react';
import { Controller, useWatch, useFormContext } from 'react-hook-form';
import { PropertyFormValues } from '@/features/admin/form/schemas/property-schema';
import { formatNumberWithDots, parseRawNumber } from '@/lib/utils-formatting';
import { getInputClass, getSelectClass } from '../utils/form-utils';
import { PropietarioModal, ColegaModal } from '@/features/catalogos';
import { EntityCombobox, type ComboboxOption } from '@/components/ui/entity-combobox';
import type { TipoInmueble, Agente, Propietario, Colega } from '@prisma-client';

interface ComercialSectionProps {
  mercados: TipoInmueble[];
  subtiposDisponibles: TipoInmueble[];
  selectedMercadoId: number;
  setSelectedMercadoId: (id: number) => void;
  agentes: Agente[];
  propietarios: Propietario[];
  colegas: Colega[];
  isPending: boolean;
}

export function ComercialSection({
  mercados,
  subtiposDisponibles,
  selectedMercadoId,
  setSelectedMercadoId,
  agentes,
  propietarios,
  colegas,
  isPending,
}: ComercialSectionProps) {
  const {
    register,
    control,
    trigger,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<PropertyFormValues>();

  const origen = useWatch({ control, name: 'origen' });
  const esPreventa = useWatch({ control, name: 'esPreventa' });
  const propietarioIdActual = useWatch({ control, name: 'propietarioId' });
  const colegaIdActual = useWatch({ control, name: 'colegaId' });

  const [listaPropietarios, setListaPropietarios] = useState(propietarios);
  const [listaColegas, setListaColegas] = useState(colegas);

  const [propietarioModal, setPropietarioModal] = useState<{
    isOpen: boolean;
    editing: Propietario | null;
  }>({ isOpen: false, editing: null });

  const [colegaModal, setColegaModal] = useState<{
    isOpen: boolean;
    editing: Colega | null;
  }>({ isOpen: false, editing: null });

  const opcionesPropietarios: ComboboxOption[] = useMemo(
    () =>
      listaPropietarios.map((p) => ({
        id: p.id,
        label: `${p.nombre}${p.apellido ? ` ${p.apellido}` : ''}`,
        sublabel: [p.telefono, p.email].filter(Boolean).join(' · ') || undefined,
        searchKeywords: p.notasPrivadas ?? undefined,
      })),
    [listaPropietarios]
  );

  const opcionesColegas: ComboboxOption[] = useMemo(
    () =>
      listaColegas.map((c) => ({
        id: c.id,
        label: c.inmobiliaria,
        sublabel:
          [[c.nombre, c.apellido].filter(Boolean).join(' '), c.telefono, c.email]
            .filter(Boolean)
            .join(' · ') || undefined,
        searchKeywords: c.notasPrivadas ?? undefined,
      })),
    [listaColegas]
  );

  const propietarioSeleccionado =
    listaPropietarios.find((p) => p.id === propietarioIdActual) ?? null;
  const colegaSeleccionado =
    listaColegas.find((c) => c.id === colegaIdActual) ?? null;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-orange-100 text-brand-orange font-bold text-xs">
          2
        </span>
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
          Información Comercial y Clasificación
        </h2>
      </div>

      {/* FILA 1: TÍTULO + MERCADO / SUBTIPO */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
            Título Comercial <span className="text-red-500">*</span>
          </label>
          <input
            {...register('titulo')}
            placeholder="Ej: Nave Industrial 2800m² en Polo Hudson"
            className={getInputClass(!!errors.titulo)}
          />
          {errors.titulo && (
            <span className="text-xs font-semibold text-red-500 mt-1 block">
              ❌ {errors.titulo.message}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
              Mercado Principal <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedMercadoId}
              onChange={(e) => {
                const id = Number(e.target.value);
                setSelectedMercadoId(id);
                setValue('tipoInmuebleId', 0, {
                  shouldValidate: false,
                  shouldDirty: true,
                });
                clearErrors('tipoInmuebleId');
              }}
              className={getSelectClass(false)}
            >
              <option value={0}>Seleccionar Mercado...</option>
              {mercados.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
              Categoría Específica <span className="text-red-500">*</span>
            </label>
            <Controller
              name="tipoInmuebleId"
              control={control}
              render={({ field }) => (
                <select
                  disabled={!selectedMercadoId || isPending}
                  value={field.value ?? 0}
                  className={getSelectClass(!!errors.tipoInmuebleId)}
                  onChange={(e) => {
                    const selectedId = Number(e.target.value);
                    field.onChange(selectedId);
                    if (selectedId > 0) clearErrors('tipoInmuebleId');
                  }}
                >
                  <option value={0}>
                    {!selectedMercadoId
                      ? '👈 Elija primero un Mercado'
                      : isPending
                      ? 'Cargando subtipos...'
                      : 'Seleccionar Subtipo...'}
                  </option>
                  {subtiposDisponibles.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.nombre}
                    </option>
                  ))}
                </select>
              )}
            />
            {errors.tipoInmuebleId && (
              <span className="text-xs font-semibold text-red-500 mt-1 block">
                ❌ {errors.tipoInmuebleId.message as string}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* FILA 2: OPERACIÓN, MONEDA, PRECIO, FINANCIACIÓN Y PREVENTA */}
      <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
              Operación <span className="text-red-500">*</span>
            </label>
            <select
              {...register('categoria')}
              className={getSelectClass(!!errors.categoria)}
            >
              <option value="venta">Venta</option>
              <option value="alquiler">Alquiler</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
              Moneda <span className="text-red-500">*</span>
            </label>
            <select
              {...register('moneda')}
              className={getSelectClass(!!errors.moneda)}
            >
              <option value="USD">USD ($)</option>
              <option value="ARS">ARS ($)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
              Precio <span className="text-red-500">*</span>
            </label>
            <Controller
              name="precio"
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <input
                  type="text"
                  placeholder="$ 0"
                  value={value ? formatNumberWithDots(value) : ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    onChange(val !== '' ? parseRawNumber(val) : undefined);
                  }}
                  onBlur={onBlur}
                  className={getInputClass(!!errors.precio)}
                />
              )}
            />
            {errors.precio && (
              <span className="text-xs font-semibold text-red-500 mt-1 block">
                ❌ {errors.precio.message}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Financiación / Facilidades de Pago (Opcional)
            </label>
            <input
              type="text"
              {...register('financiacion')}
              placeholder="Ej: Anticipo USD 182.000 + 20 cuotas"
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-orange outline-none transition"
            />
          </div>

          <label
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border cursor-pointer select-none transition-colors ${
              esPreventa
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <input
              type="checkbox"
              {...register('esPreventa')}
              className="w-4 h-4 accent-amber-500 rounded cursor-pointer shrink-0"
            />
            <span className="text-xs font-bold leading-tight">¿Es Preventa / Loteo?</span>
          </label>
        </div>

        {esPreventa && (
          <div className="pt-2.5 border-t border-amber-200/70 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            <div>
              <label className="block text-[11px] font-bold text-amber-900 mb-1">
                Fecha Estimada de Entrega
              </label>
              <Controller
                name="fechaEstimadaEntrega"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <input
                    type="date"
                    value={
                      value
                        ? typeof value === 'string'
                          ? value.split('T')[0]
                          : new Date(value).toISOString().split('T')[0]
                        : ''
                    }
                    onChange={(e) => onChange(e.target.value || null)}
                    onBlur={onBlur}
                    className="w-full bg-white border border-amber-300 rounded-xl p-2 text-xs font-bold text-amber-950 outline-none focus:ring-2 focus:ring-amber-500"
                  />
                )}
              />
            </div>
            <p className="md:col-span-2 text-[11px] text-amber-800 leading-relaxed">
              Al marcar preventa y asignar fecha, se pre-seleccionarán los plazos de entrega
              cuando esta propiedad se sume a una propuesta de inversión.
            </p>
          </div>
        )}
      </div>

      {/* FILA 3: SUPERFICIES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
            Superficie Total (m²) <span className="text-red-500">*</span>
          </label>
          <Controller
            name="superficieTotal"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <input
                type="text"
                placeholder="Ej: 5.000"
                value={
                  value !== undefined && value !== null ? formatNumberWithDots(value) : ''
                }
                onChange={(e) => {
                  const rawInput = e.target.value;
                  if (rawInput === '') {
                    onChange(0);
                    return;
                  }
                  if (rawInput.endsWith(',') || rawInput.endsWith('.')) {
                    onChange(rawInput as any);
                    return;
                  }
                  onChange(parseRawNumber(rawInput));
                }}
                onBlur={() => {
                  if (typeof value === 'string') onChange(parseRawNumber(value));
                  onBlur();
                }}
                className={getInputClass(!!errors.superficieTotal)}
              />
            )}
          />
          {errors.superficieTotal && (
            <span className="text-xs font-semibold text-red-500 mt-1 block">
              ❌ {errors.superficieTotal.message as string}
            </span>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
            Sup. Cubierta (m²) <span className="text-red-500">*</span>
          </label>
          <Controller
            name="superficieCubierta"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <input
                type="text"
                placeholder="Ej: 2.800"
                value={
                  value !== undefined && value !== null ? formatNumberWithDots(value) : ''
                }
                onChange={(e) => {
                  const rawInput = e.target.value;
                  if (rawInput === '') {
                    onChange(0);
                    return;
                  }
                  if (rawInput.endsWith(',') || rawInput.endsWith('.')) {
                    onChange(rawInput as any);
                    return;
                  }
                  onChange(parseRawNumber(rawInput));
                }}
                onBlur={() => {
                  if (typeof value === 'string') onChange(parseRawNumber(value));
                  onBlur();
                }}
                className={getInputClass(!!errors.superficieCubierta)}
              />
            )}
          />
          {errors.superficieCubierta && (
            <span className="text-xs font-semibold text-red-500 mt-1 block">
              ❌ {errors.superficieCubierta.message as string}
            </span>
          )}
        </div>
      </div>

      {/* FILA 4: GESTIÓN INTERNA (AGENTE + ORIGEN + PROPIETARIO/COLEGA) */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
              Agente Responsable <span className="text-red-500">*</span>
            </label>
            <select
              {...register('agenteId', { valueAsNumber: true })}
              className={getSelectClass(!!errors.agenteId)}
            >
              {agentes
                .filter((a) => a.nombre !== 'Admin')
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nombre} {a.apellido}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
              Origen de la Cartera <span className="text-red-500">*</span>
            </label>
            <Controller
              name="origen"
              control={control}
              render={({ field }) => (
                <select
                  value={field.value}
                  onChange={async (e) => {
                    const nuevoOrigen = e.target.value as 'own' | 'fromColleague' | '';
                    field.onChange(nuevoOrigen);

                    if (nuevoOrigen === 'own') {
                      setValue('colegaId', null);
                      clearErrors('colegaId');
                      await trigger('propietarioId');
                    } else if (nuevoOrigen === 'fromColleague') {
                      setValue('propietarioId', null);
                      clearErrors('propietarioId');
                      await trigger('colegaId');
                    }
                  }}
                  className={getSelectClass(!!errors.origen)}
                >
                  <option value="" disabled>
                    Seleccionar origen...
                  </option>
                  <option value="own">Cartera Propia</option>
                  <option value="fromColleague">De Colega</option>
                </select>
              )}
            />
          </div>
        </div>

        {origen === 'own' && (
          <div className="bg-orange-50/40 p-3.5 rounded-xl border border-orange-100">
            <Controller
              name="propietarioId"
              control={control}
              render={({ field }) => (
                <EntityCombobox
                  label="Propietario Asignado"
                  placeholder="Buscar propietario por nombre, teléfono o email..."
                  emptyMessage="No se encontró ningún propietario"
                  options={opcionesPropietarios}
                  value={field.value}
                  onChange={(val) => {
                    const numVal = val ? Number(val) : null;
                    field.onChange(numVal);
                    if (numVal) clearErrors('propietarioId');
                  }}
                  onCreateNew={() => setPropietarioModal({ isOpen: true, editing: null })}
                  createNewLabel="+ Nuevo Propietario"
                  onEditSelected={() =>
                    setPropietarioModal({ isOpen: true, editing: propietarioSeleccionado })
                  }
                  editSelectedLabel="Editar"
                  error={errors.propietarioId?.message as string | undefined}
                />
              )}
            />
          </div>
        )}

        {origen === 'fromColleague' && (
          <div
            className={`p-3.5 rounded-xl border transition-colors ${
              errors.colegaId
                ? 'bg-red-50/60 border-red-300 ring-1 ring-red-300'
                : 'bg-blue-50/40 border-blue-100'
            }`}
          >
            <Controller
              name="colegaId"
              control={control}
              render={({ field }) => (
                <EntityCombobox
                  label="Inmobiliaria Colega / Contacto"
                  placeholder="Buscar inmobiliaria, corredor o teléfono..."
                  emptyMessage="No se encontró ningún colega"
                  options={opcionesColegas}
                  value={field.value}
                  onChange={(val) => {
                    const numVal = val ? Number(val) : null;
                    field.onChange(numVal);
                    if (numVal) clearErrors('colegaId');
                  }}
                  onCreateNew={() => setColegaModal({ isOpen: true, editing: null })}
                  createNewLabel="+ Nuevo Colega"
                  onEditSelected={() =>
                    setColegaModal({ isOpen: true, editing: colegaSeleccionado })
                  }
                  editSelectedLabel="Editar"
                  error={errors.colegaId?.message as string | undefined}
                />
              )}
            />
          </div>
        )}
      </div>

      {/* FILA 5: DESCRIPCIÓN PÚBLICA */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
          Descripción de la Publicación <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register('descripcion')}
          rows={5}
          placeholder="Redactá una descripción detallada de la propiedad, accesos, ventajas industriales, estado de los techos, etc..."
          className={getInputClass(!!errors.descripcion)}
        />
        {errors.descripcion && (
          <p className="text-xs text-red-500 mt-1 font-semibold">
            ❌ {errors.descripcion.message as string}
          </p>
        )}
      </div>

      {/* MODALES */}
      <PropietarioModal
        isOpen={propietarioModal.isOpen}
        initialData={propietarioModal.editing}
        onClose={() => setPropietarioModal({ isOpen: false, editing: null })}
        onSaved={(guardado) => {
          setListaPropietarios((prev) => {
            const exists = prev.some((item) => item.id === guardado.id);
            return exists
              ? prev.map((item) => (item.id === guardado.id ? guardado : item))
              : [...prev, guardado];
          });
          setValue('propietarioId', guardado.id, {
            shouldValidate: true,
            shouldDirty: true,
          });
          clearErrors('propietarioId');
        }}
      />

      <ColegaModal
        isOpen={colegaModal.isOpen}
        initialData={colegaModal.editing}
        onClose={() => setColegaModal({ isOpen: false, editing: null })}
        onSaved={(guardado) => {
          setListaColegas((prev) => {
            const exists = prev.some((item) => item.id === guardado.id);
            return exists
              ? prev.map((item) => (item.id === guardado.id ? guardado : item))
              : [...prev, guardado];
          });
          setValue('colegaId', guardado.id, {
            shouldValidate: true,
            shouldDirty: true,
          });
          clearErrors('colegaId');
        }}
      />
    </div>
  );
}