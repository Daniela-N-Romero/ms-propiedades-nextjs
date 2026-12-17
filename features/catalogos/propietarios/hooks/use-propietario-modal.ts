// features/catalogos/propietarios/hooks/use-propietario-modal.ts
'use client';

import { useState, useEffect } from 'react';
import { savePropietarioAction, type PropietarioFormInput } from '@/actions/propietarios-actions';
import type { Propietario } from '@prisma-client';

const EMPTY_PROPIETARIO: PropietarioFormInput = {
  nombre: '',
  apellido: '',
  telefono: '',
  email: '',
  notasPrivadas: '',
};

export function usePropietarioModal(
  initialData: Propietario | null | undefined,
  onClose: () => void,
  onSaved: (propietario: Propietario) => void
) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<PropietarioFormInput>(() =>
    initialData
      ? {
          nombre: initialData.nombre ?? '',
          apellido: initialData.apellido ?? '',
          telefono: initialData.telefono ?? '',
          email: initialData.email ?? '',
          notasPrivadas: initialData.notasPrivadas ?? '',
        }
      : EMPTY_PROPIETARIO
  );

  const handleChange = (field: keyof PropietarioFormInput, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setError(null);
    setIsSubmitting(true);

    const res = await savePropietarioAction(formData, initialData?.id);
    setIsSubmitting(false);

    if (res.success && res.propietario) {
      onSaved(res.propietario as Propietario);
      onClose();
    } else {
      setError(res.error || 'Error al guardar el propietario.');
    }
  };

  return { formData, isSubmitting, error, handleChange, handleSubmit };
}