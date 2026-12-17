import { useCallback, useEffect, useState } from 'react';
import {
  llamadasApi,
  type LlamadaTaller,
  type LlamadaTallerUpdatePayload,
} from '../services/api';

function describirError(err: unknown, porDefecto: string) {
  return err instanceof Error ? err.message : porDefecto;
}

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
      setError(describirError(err, 'Error al cargar las llamadas'));
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    llamadasApi
      .listar()
      .then((data) => {
        if (activo) setLlamadas(data);
      })
      .catch((err) => {
        if (activo) setError(describirError(err, 'Error al cargar las llamadas'));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const agregarLlamada = useCallback(async (nueva: LlamadaTaller) => {
    setError(null);
    try {
      const creada = await llamadasApi.crear(nueva);
      setLlamadas((prev) => [creada, ...prev]);
      return creada;
    } catch (err) {
      setError(describirError(err, 'Error al crear la llamada'));
      throw err;
    }
  }, []);

  const editarLlamada = useCallback(
    async (id: string, cambios: LlamadaTallerUpdatePayload) => {
      setError(null);
      try {
        const actualizada = await llamadasApi.actualizar(id, cambios);
        setLlamadas((prev) =>
          prev.map((item) => (item.id === id ? actualizada : item))
        );
        return actualizada;
      } catch (err) {
        setError(describirError(err, 'Error al actualizar la llamada'));
        throw err;
      }
    },
    []
  );

  const alternarEstadoLlamada = useCallback(
    async (id: string) => {
      const actual = llamadas.find((item) => item.id === id);
      if (!actual) return;
      // Antes alternaba "Completado"/"Pendiente", que el panel no reconoce.
      // Ciclo: Pendiente -> En proceso -> Finalizada -> (reabrir) En proceso.
      const nuevoEstado = actual.estado === 'En proceso' ? 'Finalizada' : 'En proceso';
      await editarLlamada(id, { estado: nuevoEstado });
    },
    [llamadas, editarLlamada]
  );

  const eliminarLlamada = useCallback(async (id: string) => {
    setError(null);
    try {
      await llamadasApi.eliminar(id);
      setLlamadas((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(describirError(err, 'Error al eliminar la llamada'));
      throw err;
    }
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
