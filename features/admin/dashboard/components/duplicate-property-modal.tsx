'use client';

import { useState } from 'react';
import { slugify } from '@/lib/utils-formatting';

interface DuplicatePropertyModalProps {
  prop: { id: number; titulo: string } | null;
  onClose: () => void;
  onSuccess: (duplicatedId: number) => void;
}

export function DuplicatePropertyModal({
  prop,
  onClose,
  onSuccess,
}: DuplicatePropertyModalProps) {
  if (!prop) return null;

  return (
    <DuplicatePropertyModalContent
      key={prop.id}
      prop={prop}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

function DuplicatePropertyModalContent({
  prop,
  onClose,
  onSuccess,
}: {
  prop: { id: number; titulo: string };
  onClose: () => void;
  onSuccess: (duplicatedId: number) => void;
}) {
  const [titulo, setTitulo] = useState(prop.titulo);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewSlug = slugify(titulo.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const limpio = titulo.trim();

    if (limpio.length < 3) {
      setError('Ingresá un título válido (mínimo 3 caracteres).');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/properties/${prop.id}/duplicate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo: limpio }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || 'No se pudo duplicar la propiedad.');
        setIsSubmitting(false);
        return;
      }

      onSuccess(data.duplicatedId);
    } catch {
      setError('Error de conexión al intentar duplicar la propiedad.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h3 className="font-spartan font-bold text-sm text-slate-900 uppercase tracking-wider">
            📋 Duplicar Propiedad
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center font-bold text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-slate-600">
            Ingresá el título para la nueva copia. Se creará como <strong>borrador</strong> con una URL nueva generada a partir de este nombre.
          </p>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
              Nuevo título comercial <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => {
                setTitulo(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ej: Galpón 1500m² en Parque Industrial Burzaco (Lote 2)"
              className="w-full px-3 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-brand-orange"
              autoFocus
            />
            {previewSlug && (
              <p className="text-[11px] text-slate-500 mt-1.5 font-mono truncate">
                URL: /propiedades/{previewSlug}
              </p>
            )}
            {error && (
              <p className="text-xs font-semibold text-red-600 mt-1.5">
                ❌ {error}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Duplicando...' : 'Crear copia'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}