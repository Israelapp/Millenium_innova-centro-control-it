import { PackageSearch } from 'lucide-react';
import { TarjetaPedido } from './TarjetaPedido';
import type { PedidoTaller } from '../type/control-it';

interface ListadoPedidosProps {
  pedidosFiltrados: PedidoTaller[];
  terminoBusqueda: string;
  hayFiltrosActivos: boolean;
  onLimpiarFiltros: () => void;
  cargando?: boolean;
  onAlternarEstadoItem: (pedidoId: string, itemId: number) => void;
  onEditar: (pedido: PedidoTaller) => void;
  onEliminar: (id: string) => void;
}

export function ListadoPedidos({
  pedidosFiltrados,
  terminoBusqueda,
  hayFiltrosActivos,
  onLimpiarFiltros,
  cargando = false,
  onAlternarEstadoItem,
  onEditar,
  onEliminar,
}: ListadoPedidosProps) {
  if (cargando) {
    return (
      <div aria-busy="true" className="space-y-2.5 sm:space-y-3">
        {Array.from({ length: 3 }).map((_, indice) => (
          <div key={indice} className="glass rounded-2xl p-3.5 sm:p-5">
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <div className="skeleton h-5 w-20 rounded-md" />
                  <div className="skeleton h-5 w-24 rounded-full" />
                </div>
                <div className="skeleton h-4 w-56 max-w-full rounded" />
                <div className="skeleton h-3.5 w-64 max-w-full rounded" />
              </div>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <div className="skeleton h-8 flex-1 rounded-full sm:w-28 sm:flex-none" />
                <div className="skeleton h-8 w-9 rounded-xl" />
                <div className="skeleton h-8 w-9 rounded-xl" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (pedidosFiltrados.length === 0) {
    return (
      <div className="panel-inset flex flex-col items-center gap-3 rounded-2xl px-5 py-10 text-center sm:px-6 sm:py-12">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/20">
          <PackageSearch className="h-6 w-6" />
        </span>
        <p className="max-w-sm text-sm text-ink-muted">
          {terminoBusqueda
            ? `No se encontraron pedidos para "${terminoBusqueda}".`
            : 'No hay pedidos registrados con estos filtros.'}
        </p>
        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={onLimpiarFiltros}
            className="cursor-pointer rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/15 dark:border-emerald-400/30 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
          >
            Limpiar búsqueda y filtros
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5 sm:space-y-3">
      {pedidosFiltrados.map((item, indice) => (
        <div
          key={item.id}
          className="animate-fade-up"
          style={{ animationDelay: `${Math.min(indice, 8) * 40}ms` }}
        >
          <TarjetaPedido
            pedido={item}
            onAlternarEstadoItem={onAlternarEstadoItem}
            onEditar={onEditar}
            onEliminar={onEliminar}
          />
        </div>
      ))}
    </div>
  );
}
