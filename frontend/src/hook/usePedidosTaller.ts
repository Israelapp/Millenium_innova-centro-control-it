import { useCallback, useEffect, useState } from 'react';
import { pedidosApi, type PedidoTallerUpdatePayload } from '../services/api';
import type { EstadoPedido, PedidoTaller } from '../type/control-it';

export type { PedidoTaller };

export const CICLO_ESTADOS_PEDIDO: EstadoPedido[] = [
  'Pendiente',
  'Pedido',
  'Recibido',
  'Entregado',
];

export function siguienteEstadoPedido(estado: EstadoPedido): EstadoPedido {
  const indice = CICLO_ESTADOS_PEDIDO.indexOf(estado);
  return CICLO_ESTADOS_PEDIDO[(indice + 1) % CICLO_ESTADOS_PEDIDO.length];
}

function describirError(err: unknown, porDefecto: string) {
  return err instanceof Error ? err.message : porDefecto;
}

export function usePedidosTaller() {
  const [pedidos, setPedidos] = useState<PedidoTaller[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargarPedidos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const data = await pedidosApi.listar();
      setPedidos(data);
    } catch (err) {
      setError(describirError(err, 'Error al cargar los pedidos'));
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    pedidosApi
      .listar()
      .then((data) => {
        if (activo) setPedidos(data);
      })
      .catch((err) => {
        if (activo) setError(describirError(err, 'Error al cargar los pedidos'));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const agregarPedido = useCallback(async (nuevo: PedidoTaller) => {
    setError(null);
    try {
      const creado = await pedidosApi.crear(nuevo);
      setPedidos((prev) => [creado, ...prev]);
      return creado;
    } catch (err) {
      setError(describirError(err, 'Error al crear el pedido'));
      throw err;
    }
  }, []);

  const editarPedido = useCallback(
    async (id: string, cambios: PedidoTallerUpdatePayload) => {
      setError(null);
      try {
        const actualizado = await pedidosApi.actualizar(id, cambios);
        setPedidos((prev) =>
          prev.map((item) => (item.id === id ? actualizado : item))
        );
        return actualizado;
      } catch (err) {
        setError(describirError(err, 'Error al actualizar el pedido'));
        throw err;
      }
    },
    []
  );

  const alternarEstadoItem = useCallback(
    async (pedidoId: string, itemId: number) => {
      const actual = pedidos.find((item) => item.id === pedidoId);
      const detalle = actual?.items.find((item) => item.id === itemId);
      if (!detalle) return;

      setError(null);
      try {
        const actualizado = await pedidosApi.actualizarItem(pedidoId, itemId, {
          estado: siguienteEstadoPedido(detalle.estado),
        });
        setPedidos((prev) =>
          prev.map((item) => (item.id === pedidoId ? actualizado : item))
        );
        return actualizado;
      } catch (err) {
        setError(
          describirError(err, 'Error al actualizar el estado del artículo')
        );
        throw err;
      }
    },
    [pedidos]
  );

  const eliminarPedido = useCallback(async (id: string) => {
    setError(null);
    try {
      await pedidosApi.eliminar(id);
      setPedidos((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(describirError(err, 'Error al eliminar el pedido'));
      throw err;
    }
  }, []);

  return {
    pedidos,
    cargando,
    error,
    cargarPedidos,
    agregarPedido,
    editarPedido,
    alternarEstadoItem,
    eliminarPedido,
  };
}
