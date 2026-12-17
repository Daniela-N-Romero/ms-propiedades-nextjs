'use client';

import { useState, useEffect } from 'react';
import { saveParqueIndustrialAction } from '@/actions/parques-actions';
import type { ParqueIndustrialServer } from '@/types/server-data';


export interface ParqueModalFormState {
  nombre: string;
  direccionAcceso: string;
  conectividad: string;
  alquilerM2Referencial: string;
  precioTierraM2Ref: string;
  latitud: string;
  longitud: string;
  zonaId: string;
  esPreventa: boolean;
  fechaEstimadaEntrega: string;
}

const EMPTY_STATE: ParqueModalFormState = {
  nombre: '',
  direccionAcceso: '',
  conectividad: '',
  alquilerM2Referencial: '',
  precioTierraM2Ref: '',
  latitud: '',
  longitud: '',
  zonaId: '',
  esPreventa: false,
  fechaEstimadaEntrega: '',
};

export function useParqueModal(
  initialData: ParqueIndustrialServer | null | undefined,
  defaultCoords: { lat?: number | null; lng?: number | null } | undefined,
  defaultZonaId: number | null | undefined,
  onClose: () => void,
  onSaved: (parque: ParqueIndustrialServer) => void
) {

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<ParqueModalFormState>(() =>
    initialData ? 
    {
        nombre: initialData.nombre ?? '',
        direccionAcceso: initialData.direccionAcceso ?? '',
        conectividad: initialData.conectividad ?? '',
        alquilerM2Referencial:
          initialData.alquilerM2Referencial != null ? String(initialData.alquilerM2Referencial) : '',
        precioTierraM2Ref:
          initialData.precioTierraM2Ref != null ? String(initialData.precioTierraM2Ref) : '',
        latitud: initialData.latitud != null ? String(initialData.latitud) : '',
        longitud: initialData.longitud != null ? String(initialData.longitud) : '',
        zonaId: initialData.zonaId != null ? String(initialData.zonaId) : '',
        esPreventa: Boolean(initialData.esPreventa),
        fechaEstimadaEntrega: initialData.fechaEstimadaEntrega
          ? new Date(initialData.fechaEstimadaEntrega).toISOString().split('T')[0]
          : '',
      } : {
        ...EMPTY_STATE,
        latitud: defaultCoords?.lat ? String(defaultCoords.lat) : '',
        longitud: defaultCoords?.lng ? String(defaultCoords.lng) : '',
        zonaId: defaultZonaId && defaultZonaId > 0 ? String(defaultZonaId) : '',
      }
  );

  const handleChange = <K extends keyof ParqueModalFormState>(
    field: K,
    value: ParqueModalFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setError(null);
    setIsSubmitting(true);

    if (!form.nombre.trim()) {
      setError('El nombre del parque es obligatorio.');
      return;
    }
    if (!form.zonaId || Number(form.zonaId) <= 0) {
      setError('Seleccioná Región, Partido y Localidad del parque.');
      return;
    }
    if (!form.direccionAcceso.trim()) {
      setError('La dirección de acceso es obligatoria.');
      return;
    }
    if (!form.conectividad.trim()) {
      setError('Agregá una referencia básica de conectividad o accesos.');
      return;
    }
    if (!form.latitud || !form.longitud) {
      setError('Marcá la ubicación del parque en el mapa.');
      return;
    }

    const result = await saveParqueIndustrialAction(
      {
        nombre: form.nombre,
        direccionAcceso: form.direccionAcceso || null,
        conectividad: form.conectividad || null,
        alquilerM2Referencial: form.alquilerM2Referencial ? Number(form.alquilerM2Referencial) : null,
        precioTierraM2Ref: form.precioTierraM2Ref ? Number(form.precioTierraM2Ref) : null,
        latitud: form.latitud ? Number(form.latitud) : null,
        longitud: form.longitud ? Number(form.longitud) : null,
        zonaId: form.zonaId ? Number(form.zonaId) : null,
        esPreventa: form.esPreventa,
        fechaEstimadaEntrega: form.fechaEstimadaEntrega || null,
      },
      initialData?.id
    );

    setIsSubmitting(false);

    if (result.success && result.parque) {
      onSaved(result.parque as ParqueIndustrialServer);
      onClose();
    } else {
      setError(result.error || 'Error al guardar el parque industrial.');
    }
  };

  return {
    form,
    handleChange,
    isSubmitting,
    error,
    handleSubmit,
  };
}