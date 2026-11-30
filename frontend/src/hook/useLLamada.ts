import { useCallback, useEffect, useState } from 'react';
import {
  llamadasApi,
  type LlamadaTaller,
  type LlamadaTallerUpdatePayload,
} from '../services/api';

export type { LlamadaTaller };

export function useLlamadasTaller() {
  const [llamadas, setLlamadas] = useState<LlamadaTaller[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargarLlamadas = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const data = await llamadasApi.listar();
      setLlamadas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar las llamadas');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarLlamadas();
  }, [cargarLlamadas]);

  const agregarLlamada = useCallback(async (nueva: LlamadaTaller) => {
    setError(null);
    const creada = await llamadasApi.crear(nueva);
    setLlamadas((prev) => [creada, ...prev]);
    return creada;
  }, []);

  const editarLlamada = useCallback(
    async (id: string, cambios: LlamadaTallerUpdatePayload) => {
      setError(null);
      const actualizada = await llamadasApi.actualizar(id, cambios);
      setLlamadas((prev) =>
        prev.map((item) => (item.id === id ? actualizada : item))
      );
      return actualizada;
    },
    []
  );

  const alternarEstadoLlamada = useCallback(
    async (id: string) => {
      const actual = llamadas.find((item) => item.id === id);
      if (!actual) return;
      const nuevoEstado = actual.estado === 'Completado' ? 'Pendiente' : 'Completado';
      await editarLlamada(id, { estado: nuevoEstado });
    },
    [llamadas, editarLlamada]
  );

  const eliminarLlamada = useCallback(async (id: string) => {
    setError(null);
    await llamadasApi.eliminar(id);
    setLlamadas((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    llamadas,
    cargando,
    error,
    cargarLlamadas,
    agregarLlamada,
    editarLlamada,
    alternarEstadoLlamada,
    eliminarLlamada,
  };
}