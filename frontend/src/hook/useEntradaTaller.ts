import { useCallback, useEffect, useState } from 'react';
import {
  entradasApi,
  type EntradaTaller,
  type EntradaTallerUpdatePayload,
} from '../services/api';

export function useEntradasTaller() {
  const [entradas, setEntradas] = useState<EntradaTaller[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargarEntradas = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const data = await entradasApi.listar();
      setEntradas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar las entradas');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarEntradas();
  }, [cargarEntradas]);

  const agregarEntrada = useCallback(async (nueva: EntradaTaller) => {
    setError(null);
    const creada = await entradasApi.crear(nueva);
    setEntradas((prev) => [creada, ...prev]);
    return creada;
  }, []);

  const editarEntrada = useCallback(
    async (id: string, cambios: EntradaTallerUpdatePayload) => {
      setError(null);
      const actualizada = await entradasApi.actualizar(id, cambios);
      setEntradas((prev) =>
        prev.map((item) => (item.id === id ? actualizada : item))
      );
      return actualizada;
    },
    []
  );

  const alternarEstado = useCallback(
    async (id: string) => {
      const actual = entradas.find((item) => item.id === id);
      if (!actual) return;
      const estaCompletado = String(actual.estado).toLowerCase().includes('complet');
      const nuevoEstado = (
        estaCompletado ? 'En proceso' : 'Completado'
      ) as EntradaTaller['estado'];
      await editarEntrada(id, { estado: nuevoEstado });
    },
    [entradas, editarEntrada]
  );

  const eliminarEntrada = useCallback(async (id: string) => {
    setError(null);
    await entradasApi.eliminar(id);
    setEntradas((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const restaurarDatosEjemplo = useCallback(async () => {
    await cargarEntradas();
  }, [cargarEntradas]);

  return {
    entradas,
    cargando,
    error,
    cargarEntradas,
    agregarEntrada,
    editarEntrada,
    alternarEstado,
    eliminarEntrada,
    restaurarDatosEjemplo,
  };
}