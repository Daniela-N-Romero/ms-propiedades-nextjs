'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * Hook genérico para pedir datos a una API GET desde un componente cliente.
 * - Maneja automáticamente `data`, `loading` y `error`.
 * - Cancela la petición si el usuario cambia de página antes de que responda.
 * - Devuelve `refetch()` para volver a pedir los datos después de guardar/borrar algo.
 */
export function useFetchData<T>(url: string) {
  // 1. Estados internos del pedido HTTP
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Contador interno: cada vez que cambia, dispara de nuevo el useEffect para recargar
  const [reloadKey, setReloadKey] = useState(0);

  // 2. Ejecución automática al montar el componente, si cambia la `url`, o si se llama a `refetch()`
  useEffect(() => {
    // AbortController es una API nativa del navegador para cancelar un fetch en curso
    const controller = new AbortController();

    // Definimos la función async adentro del useEffect para que React 19 ESLint
    // reconozca que los `setState` ocurren de forma asíncrona tras el `await`
    async function load() {
      try {
        const res = await fetch(url, { cache: 'no-store', signal: controller.signal });

        if (!res.ok) {
          throw new Error(`Error HTTP ${res.status}`);
        }

        const json: T = await res.json();
        setData(json);
        setError(null);
      } catch (err: unknown) {
        // Si el error fue porque nosotros mismos cancelamos el pedido al salir de la pantalla, lo ignoramos
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        if (!isAbort) {
          console.error(`Error cargando ${url}:`, err);
          setError('Error al cargar los datos');
        }
      } finally {
        // Solo apagamos el spinner si la pantalla sigue abierta (no fue abortada)
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    // Función de limpieza de React: se ejecuta si el usuario sale de esta página
    return () => {
      controller.abort();
    };
  }, [url, reloadKey]);

  // 3. Función manual para volver a cargar (ej: después de crear, editar o eliminar)
  const refetch = useCallback(() => {
    setLoading(true);
    setReloadKey((prev) => prev + 1);
  }, []);

  return { data, loading, error, refetch };
}