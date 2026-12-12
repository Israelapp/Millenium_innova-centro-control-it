import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { CategoriaPedido, EstadoPedido } from '../type/control-it';
import type {
  FiltroCategoriaPedido,
  FiltroEstadoPedido,
} from '../hook/useFiltrosPedidos';

interface BarraFiltrosPedidosProps {
  totalFiltrados: number;
  terminoBusqueda: string;
  onBusquedaChange: (valor: string) => void;
  filtroEstado: FiltroEstadoPedido;
  onFiltroEstadoChange: (filtro: FiltroEstadoPedido) => void;
  filtroCategoria: FiltroCategoriaPedido;
  onFiltroCategoriaChange: (categoria: FiltroCategoriaPedido) => void;
}

const ESTADOS: FiltroEstadoPedido[] = [
  'Todos',
  'Pendiente',
  'Pedido',
  'Recibido',
  'Entregado',
];

const CATEGORIAS: CategoriaPedido[] = [
  'Cristal',
  'Funda',
  'Cable',
  'Herramienta',
  'Otro',
];

const ETIQUETA_ESTADO: Record<EstadoPedido, string> = {
  Pendiente: 'Pendiente',
  Pedido: 'En pedido',
  Recibido: 'Recibido',
  Entregado: 'Entregado',
};

export function BarraFiltrosPedidos({
  totalFiltrados,
  terminoBusqueda,
  onBusquedaChange,
  filtroEstado,
  onFiltroEstadoChange,
  filtroCategoria,
  onFiltroCategoriaChange,
}: BarraFiltrosPedidosProps) {
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

  const filtrosAplicados =
    (filtroEstado !== 'Todos' ? 1 : 0) + (filtroCategoria !== 'Todas' ? 1 : 0);

  return (
    <div className="mb-4 flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:mb-6 sm:pb-5 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
            Pedidos
          </h2>
          <span className="chip font-mono text-[11px] font-bold">{totalFiltrados}</span>
        </div>

        <button
          type="button"
          onClick={() => setFiltrosAbiertos((abierto) => !abierto)}
          aria-expanded={filtrosAbiertos}
          aria-controls="filtros-pedidos"
          className={`action-btn sm:hidden ${
            filtrosAbiertos || filtrosAplicados > 0
              ? 'border-[var(--accent)] text-[var(--accent)]'
              : ''
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
          {filtrosAplicados > 0 && (
            <span className="grid h-4 min-w-4 place-items-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-white dark:bg-emerald-400 dark:text-slate-950">
              {filtrosAplicados}
            </span>
          )}
        </button>
      </div>

      <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center xl:w-auto">
        <div className="relative w-full sm:w-64 xl:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input
            type="text"
            value={terminoBusqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
            placeholder="Buscar por cliente, artículo, teléfono..."
            aria-label="Buscar pedidos"
            className="input-glass w-full rounded-xl py-2.5 pl-9 pr-9 text-sm sm:py-2"
          />
          {terminoBusqueda && (
            <button
              type="button"
              onClick={() => onBusquedaChange('')}
              title="Limpiar búsqueda"
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-0.5 text-ink-faint transition hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div
          id="filtros-pedidos"
          className={`${
            filtrosAbiertos ? 'flex' : 'hidden'
          } flex-col gap-2.5 sm:flex sm:flex-row sm:flex-wrap sm:items-center`}
        >
          <select
            value={filtroCategoria}
            onChange={(e) =>
              onFiltroCategoriaChange(e.target.value as FiltroCategoriaPedido)
            }
            aria-label="Filtrar por categoría"
            className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm sm:w-auto sm:py-2"
          >
            <option value="Todas">Todas las categorías</option>
            {CATEGORIAS.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>

          <div className="segmented grid w-full grid-cols-3 gap-1 rounded-xl p-1 sm:inline-grid sm:w-auto sm:grid-cols-5">
            {ESTADOS.map((filtro) => (
              <button
                key={filtro}
                type="button"
                onClick={() => onFiltroEstadoChange(filtro)}
                aria-pressed={filtroEstado === filtro}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-all duration-200 sm:py-1.5 ${
                  filtroEstado === filtro
                    ? 'btn-success text-white'
                    : 'text-ink-muted hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {filtro === 'Todos'
                  ? 'Todos'
                  : ETIQUETA_ESTADO[filtro as EstadoPedido]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
