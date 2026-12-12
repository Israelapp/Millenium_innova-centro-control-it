import { useState } from 'react';
import type {
  CategoriaPedido,
  EstadoPedido,
  PedidoTaller,
} from '../type/control-it';

export type FiltroEstadoPedido = 'Todos' | EstadoPedido;
export type FiltroCategoriaPedido = 'Todas' | CategoriaPedido;

export function useFiltrosPedidos(pedidos: PedidoTaller[]) {
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstadoPedido>('Todos');
  const [filtroCategoria, setFiltroCategoria] =
    useState<FiltroCategoriaPedido>('Todas');
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>('');

  const busqueda = terminoBusqueda.trim().toLowerCase();

  const limpiarFiltros = () => {
    setTerminoBusqueda('');
    setFiltroEstado('Todos');
    setFiltroCategoria('Todas');
  };

  const hayFiltrosActivos =
    Boolean(terminoBusqueda) ||
    filtroEstado !== 'Todos' ||
    filtroCategoria !== 'Todas';

  const pedidosFiltrados = pedidos.filter((item) => {
    if (filtroEstado !== 'Todos' && item.estado !== filtroEstado) return false;
    if (filtroCategoria !== 'Todas' && item.categoria !== filtroCategoria) {
      return false;
    }
    if (!busqueda) return true;
    return [
      item.id,
      item.cliente,
      item.telefono,
      item.categoria,
      item.articulo,
      item.estado,
    ].some((valor) => String(valor ?? '').toLowerCase().includes(busqueda));
  });

  return {
    filtroEstado,
    setFiltroEstado,
    filtroCategoria,
    setFiltroCategoria,
    terminoBusqueda,
    setTerminoBusqueda,
    limpiarFiltros,
    hayFiltrosActivos,
    pedidosFiltrados,
    totalFiltrados: pedidosFiltrados.length,
  };
}
