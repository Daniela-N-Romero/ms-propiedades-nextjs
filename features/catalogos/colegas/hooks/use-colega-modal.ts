'use client';

import { useState, useEffect } from 'react';
import { saveColegaAction, type ColegaFormValues } from '@/actions/colegas-actions';
import type { Colega } from '@prisma-client';

const EMPTY_COLEGA: ColegaFormValues = {
  nombre: '',
  apellido: '',
  inmobiliaria: '',
  telefono: '',
  email: '',
  notasPrivadas: '',
};

export function useColegaModal(
  initialData: Colega | null | undefined,
  onClose: () => void,
  onSaved: (colega: Colega) => void
) {

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<ColegaFormValues>(() =>
    initialData
      ? {
          nombre: initialData.nombre ?? '',
          apellido: initialData.apellido ?? '',
          inmobiliaria: initialData.inmobiliaria ?? '',
          telefono: initialData.telefono ?? '',
          email: initialData.email ?? '',
          notasPrivadas: initialData.notasPrivadas ?? '',
        }
      : EMPTY_COLEGA
  );

  const handleChange = (field: keyof ColegaFormValues, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setError(null);
    setIsSubmitting(true);

    const res = await saveColegaAction(formData, initialData?.id);
    setIsSubmitting(false);

    if (res.success && res.colega) {
      onSaved(res.colega as Colega);
      onClose();
    } else {
      setError(res.error || 'Error al guardar el colega.');
    }
  };

  return { formData, isSubmitting, error, handleChange, handleSubmit };
}