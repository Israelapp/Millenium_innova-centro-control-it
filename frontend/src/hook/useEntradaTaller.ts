import { useCallback, useEffect, useState } from 'react';
import {
  entradasApi,
  type EntradaTaller,
  type EntradaTallerUpdatePayload,
} from '../services/api';

function describirError(err: unknown, porDefecto: string) {
  return err instanceof Error ? err.message : porDefecto;
}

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
      setError(describirError(err, 'Error al cargar las entradas'));
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    entradasApi
      .listar()
      .then((data) => {
        if (activo) setEntradas(data);
      })
      .catch((err) => {
        if (activo) setError(describirError(err, 'Error al cargar las entradas'));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const agregarEntrada = useCallback(async (nueva: EntradaTaller) => {
    setError(null);
    try {
      const creada = await entradasApi.crear(nueva);
      setEntradas((prev) => [creada, ...prev]);
      return creada;
    } catch (err) {
      setError(describirError(err, 'Error al crear la entrada'));
      throw err;
    }
  }, []);

  const editarEntrada = useCallback(
    async (id: string, cambios: EntradaTallerUpdatePayload) => {
      setError(null);
      try {
        const actualizada = await entradasApi.actualizar(id, cambios);
        setEntradas((prev) =>
          prev.map((item) => (item.id === id ? actualizada : item))
        );
        return actualizada;
      } catch (err) {
        setError(describirError(err, 'Error al actualizar la entrada'));
        throw err;
      }
    },
    []
  );

  // Ciclo: Sin iniciar -> En proceso -> Finalizada. Antes se guardaba
  // "Completado", que el panel no reconoce: por eso nada llegaba a FINALIZADAS.
  // Finalizar exige la solución, así que ese paso lo hace el formulario
  // (modo finalizar) y aquí solo se avanza o se reabre.
  const alternarEstado = useCallback(
    async (id: string) => {
      const actual = entradas.find((item) => item.id === id);
      if (!actual) return;
      // Sin iniciar -> En proceso, o reabrir una Finalizada -> En proceso.
      const nuevoEstado: EntradaTaller['estado'] = 'En proceso';
      if (actual.estado === nuevoEstado) return;
      await editarEntrada(id, { estado: nuevoEstado });
    },
    [entradas, editarEntrada]
  );

  const eliminarEntrada = useCallback(async (id: string) => {
    setError(null);
    try {
      await entradasApi.eliminar(id);
      setEntradas((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(describirError(err, 'Error al eliminar la entrada'));
      throw err;
    }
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
