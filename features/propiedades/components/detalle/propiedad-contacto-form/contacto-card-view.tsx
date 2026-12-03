"use client";

import { useState } from "react";

interface ContactoCardViewProps {
  formState: {
    nombre: string;
    telefono: string;
    email: string;
    mensaje: string;
    isSubmitting: boolean;
    submitted: boolean;
  };
  setters: {
    setNombre: (v: string) => void;
    setTelefono: (v: string) => void;
    setEmail: (v: string) => void;
    setMensaje: (v: string) => void;
  };
  handleSubmitCard: (e: React.FormEvent) => void;
}

export default function ContactoCardView({
  formState,
  setters,
  handleSubmitCard,
}: ContactoCardViewProps) {
  const [mostrarOpcional, setMostrarOpcional] = useState(false);

  return (
    <div className="pt-4 border-t border-slate-100">
      <h5 className="text-xs font-spartan font-bold text-slate-500 uppercase tracking-wider mb-3">
        O dejá tus datos y te llamamos
      </h5>

      {formState.submitted ? (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-xl text-center space-y-1">
          <p className="font-bold text-sm">✓ ¡Consulta recibida!</p>
          <p>Un asesor industrial se comunicará a la brevedad.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmitCard} className="space-y-2.5">
          <input
            type="text"
            placeholder="Nombre y Empresa *"
            required
            className="ms-input"
            value={formState.nombre}
            onChange={(e) => setters.setNombre(e.target.value)}
          />
          <input
            type="tel"
            placeholder="Teléfono / WhatsApp *"
            required
            className="ms-input"
            value={formState.telefono}
            onChange={(e) => setters.setTelefono(e.target.value)}
          />

          {!mostrarOpcional ? (
            <button
              type="button"
              onClick={() => setMostrarOpcional(true)}
              className="text-[11px] font-semibold text-slate-500 hover:text-primary underline cursor-pointer block"
            >
              + Agregar email o comentario (opcional)
            </button>
          ) : (
            <div className="space-y-2.5 pt-1">
              <input
                type="email"
                placeholder="Email corporativo (opcional)"
                className="ms-input"
                value={formState.email}
                onChange={(e) => setters.setEmail(e.target.value)}
              />
              <textarea
                rows={2}
                placeholder="Consulta adicional..."
                className="ms-input resize-none"
                value={formState.mensaje}
                onChange={(e) => setters.setMensaje(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={formState.isSubmitting}
            className="ms-btn-primary w-full py-3 text-xs mt-1"
          >
            {formState.isSubmitting ? "Enviando..." : "Solicitar Contacto"}
          </button>
        </form>
      )}
    </div>
  );
}