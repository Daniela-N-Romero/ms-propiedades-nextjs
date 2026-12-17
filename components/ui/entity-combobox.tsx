'use client';

import { useState, useRef, useEffect, useMemo } from 'react';

// Forma estándar que debe tener cada ítem que le pasemos al desplegable
export interface ComboboxOption {
  id: number | string;
  label: string;           // Texto principal visible (ej: "Parque Industrial Burzaco")
  sublabel?: string;       // Texto secundario en gris (ej: "Almirante Brown" o teléfono)
  searchKeywords?: string; // Palabras extra ocultas por las que también queremos filtrar
}

interface EntityComboboxProps {
  label?: string;
  placeholder?: string;
  emptyMessage?: string;
  options: ComboboxOption[];
  value: number | string | null | undefined;
  onChange: (id: number | string | null) => void;
  onCreateNew?: () => void;      // Acción opcional para el botón "+ Nuevo"
  createNewLabel?: string;
  onEditSelected?: () => void;   // Acción opcional para el botón "✏️ Editar"
  editSelectedLabel?: string;
  disabled?: boolean;
  error?: string;
}

/**
 * Quita tildes/diacríticos y pasa todo a minúsculas.
 * Sirve para que escribir "jose" encuentre "José" sin importar acentos ni mayúsculas.
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD') // Separa letra y tilde (ej: "é" -> "e" + "´")
    .replace(/[\u0300-\u036f]/g, ''); // Borra los caracteres de tilde
}

export function EntityCombobox({
  label,
  placeholder = 'Buscar o seleccionar...',
  emptyMessage = 'Sin resultados',
  options,
  value,
  onChange,
  onCreateNew,
  createNewLabel = '+ Nuevo',
  onEditSelected,
  editSelectedLabel = 'Editar',
  disabled = false,
  error,
}: EntityComboboxProps) {
  // Estados visuales internos del desplegable
  const [isOpen, setIsOpen] = useState(false); 
  const [query, setQuery] = useState('');      
  const [highlightedIndex, setHighlightedIndex] = useState(0); // Índice resaltado al moverse con flechas ↑/↓

  // Referencias al DOM para detectar clics fuera del componente y enfocar el input
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Busca el objeto completo dentro del array options que coincida con value. 
  // Con useMemo si el usuario escribe en el input (query cambia) o mueve las flechas (highlightedIndex cambia), 
  // React vuelve a renderizar el componente, pero como ni options ni value cambiaron, 
  // useMemo devuelve el objeto ya encontrado sin recorrer el array de nuevo.
  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.id) === String(value)) ?? null,
    [options, value]
  );

  // Filtramos la lista en tiempo real según lo que el usuario escribió en `query`
  // Normaliza el texto (quita tildes y pasa a minúsculas) y filtra toda la lista. 
  // Con useMemo si el usuario solo se mueve con las flechas del teclado (highlightedIndex cambia) o abre/cierra el menú (isOpen cambia), 
  // no hace falta volver a ejecutar normalizeText y .filter() sobre cientos de opciones.
  const filteredOptions = useMemo(() => {
    const cleanQuery = normalizeText(query.trim());
    if (!cleanQuery) return options;

    return options.filter((opt) => {
      // Unimos título, subtítulo y keywords en un solo string buscable
      const haystack = normalizeText(
        `${opt.label} ${opt.sublabel ?? ''} ${opt.searchKeywords ?? ''}`
      );
      return haystack.includes(cleanQuery);
    });
  }, [options, query]);

  // 3. Efecto para cerrar la lista automáticamente si el usuario hace clic fuera del componente
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setQuery(''); // Limpiamos la búsqueda pendiente al cerrar
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Selecciona una opción de la lista, avisa al padre y cierra el menú
  const handleSelect = (option: ComboboxOption) => {
    onChange(option.id);
    setQuery('');
    setIsOpen(false);
  };

  // Limpia la selección actual (botón "✕") sin abrir el menú
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation(); // Evita que el clic dispare eventos del contenedor
    onChange(null);
    setQuery('');
    setIsOpen(false);
  };

  // 4. Accesibilidad y rapidez con teclado (Flechas arriba/abajo, Enter para elegir, Escape para cerrar)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Si está cerrado y aprieta Flecha Abajo o Enter, abrimos la lista
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      e.preventDefault();
      setIsOpen(true);
      setHighlightedIndex(0);
      return;
    }
    // Si está cerrado y el usuario aprieta cualquier otra tecla (ArrowUp, Escape, letras, Tab, etc.), se corta la función para que no haga e.preventDefault() ni modifique highlightedIndex sin sentido.
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      // Avanza al siguiente ítem (vuelve al 0 al llegar al final)
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0 ? (prev + 1) % filteredOptions.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      // Retrocede al ítem anterior (va al último si estaba en el 0)
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault(); // Evita que Enter haga submit accidental del formulario padre
      const target = filteredOptions[highlightedIndex];
      if (target) handleSelect(target);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setQuery('');
    }
  };

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      {/* CABECERA SUPERIOR: LABEL A LA IZQUIERDA Y BOTONES RÁPIDOS (+ NUEVO / EDITAR) A LA DERECHA */}
      {(label || onCreateNew || (selectedOption && onEditSelected)) && (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label className="block text-xs font-bold text-slate-700">{label}</label>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1.5">
            {/* Botón "Editar": solo aparece si hay un ítem seleccionado y nos pasaron `onEditSelected` */}
            {selectedOption && onEditSelected && !disabled && (
              <button
                type="button"
                onClick={onEditSelected}
                className="px-2 py-0.5 text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors cursor-pointer"
              >
                ✏️ {editSelectedLabel}
              </button>
            )}

            {/* Botón "+ Nuevo": abre el modal de creación rápida */}
            {onCreateNew && !disabled && (
              <button
                type="button"
                onClick={onCreateNew}
                className="px-2 py-0.5 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer"
              >
                {createNewLabel}
              </button>
            )}
          </div>
        </div>
      )}

      {/* CAJA DE TEXTO PRINCIPAL */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          disabled={disabled}
          // Cuando está abierto muestra lo que escribís (`query`); cuando está cerrado muestra el nombre elegido
          value={isOpen ? query : selectedOption ? selectedOption.label : ''}
          placeholder={selectedOption ? selectedOption.label : placeholder}
          onFocus={() => {
            if (!disabled) {
              setIsOpen(true);
              setHighlightedIndex(0);
            }
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlightedIndex(0);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className={`w-full px-3.5 py-2.5 pr-16 rounded-xl border text-xs font-medium outline-none transition-all ${
            disabled
              ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
              : error
              ? 'bg-white border-red-400 focus:ring-2 focus:ring-red-200 text-slate-900'
              : 'bg-slate-50 focus:bg-white border-slate-300 focus:border-brand-dark focus:ring-2 focus:ring-brand-dark/10 text-slate-900'
          }`}
        />

        {/* BOTONES INTERNOS DERECHA: LIMPIAR SELECCIÓN (✕) Y ABRIR/CERRAR LISTA (▾) */}
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {selectedOption && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              title="Quitar selección"
              className="px-1.5 py-0.5 text-[11px] font-bold text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
            >
              ✕
            </button>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (disabled) return;
              setIsOpen((prev) => !prev);
              if (!isOpen) {
                setHighlightedIndex(0);
                inputRef.current?.focus(); //cuando el usuario hace clic para abrir la lista, se llama a inputRef.current?.focus() para que pueda empezar a escribir enseguida sin tener que volver a hacer clic en la caja
              }
            }}
            className="px-1 text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
          >
            {isOpen ? '▴' : '▾'}
          </button>
        </div>
      </div>

      {/* MENÚ FLOTANTE CON LOS RESULTADOS FILTRADOS */}
      {isOpen && !disabled && (
        <div className="absolute z-40 mt-1 w-full max-h-60 overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-xl py-1 text-xs">
          {filteredOptions.length === 0 ? (
            // Estado vacío: si no hay coincidencias, ofrece crear el registro ahí mismo
            <div className="px-3.5 py-3 text-slate-400 italic flex items-center justify-between gap-2">
              <span>{emptyMessage}</span>
              {onCreateNew && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onCreateNew();
                  }}
                  className="font-bold text-blue-600 hover:underline not-italic cursor-pointer"
                >
                  {createNewLabel}
                </button>
              )}
            </div>
          ) : (
            filteredOptions.map((opt, idx) => {
              const isSelected = String(opt.id) === String(value);
              const isHighlighted = idx === highlightedIndex;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => handleSelect(opt)}
                  className={`w-full text-left px-3.5 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'bg-slate-100 text-slate-900'
                      : isSelected
                      ? 'bg-blue-50/70 text-blue-900 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block truncate font-semibold">{opt.label}</span>
                    {opt.sublabel && (
                      <span className="block truncate text-[11px] text-slate-400 font-normal">
                        {opt.sublabel}
                      </span>
                    )}
                  </div>
                  {isSelected && <span className="text-blue-600 font-bold shrink-0">✓</span>}
                </button>
              );
            })
          )}
        </div>
      )}

      {/* MENSAJE DE ERROR DE VALIDACIÓN (SI EXISTE) */}
      {error && <p className="text-[11px] font-semibold text-red-600">{error}</p>}
    </div>
  );
}