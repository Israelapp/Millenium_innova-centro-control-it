import { SearchX } from 'lucide-react';
import { TarjetaEntrada } from './TarjetaEntrada';
import { TarjetaLlamada } from './TarjetaLlamada';
import type { EntradaConEdicion } from './ModalNuevaEntrada';
import type { LlamadaTaller } from '../hook/useLLamada';

interface ListadoRegistrosProps {
  esVistaLlamadas: boolean;
  terminoBusqueda: string;
  hayFiltrosActivos: boolean;
  onLimpiarFiltros: () => void;
  entradasFiltradas: EntradaConEdicion[];
  llamadasFiltradas: LlamadaTaller[];
  cargando?: boolean;
  onAlternarEstadoEntrada: (id: string) => void;
  onEditarEntrada: (entrada: EntradaConEdicion) => void;
  onEliminarEntrada: (id: string) => void;
  onAlternarEstadoLlamada: (id: string) => void;
  onEditarLlamada: (llamada: LlamadaTaller) => void;
  onEliminarLlamada: (id: string) => void;
}

export function ListadoRegistros({
  esVistaLlamadas,
  terminoBusqueda,
  hayFiltrosActivos,
  onLimpiarFiltros,
  entradasFiltradas,
  llamadasFiltradas,
  cargando = false,
  onAlternarEstadoEntrada,
  onEditarEntrada,
  onEliminarEntrada,
  onAlternarEstadoLlamada,
  onEditarLlamada,
  onEliminarLlamada,
}: ListadoRegistrosProps) {
  if (cargando) {
    return (
      <div aria-busy="true" className="space-y-2.5 sm:space-y-3">
        {Array.from({ length: 3 }).map((_, indice) => (
          <div key={indice} className="glass rounded-2xl p-3.5 sm:p-5">
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <div className="skeleton h-5 w-16 rounded-md" />
                  <div className="skeleton h-5 w-20 rounded-full" />
                </div>
                <div className="skeleton h-4 w-52 max-w-full rounded" />
                <div className="skeleton h-3.5 w-72 max-w-full rounded" />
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

  const total = esVistaLlamadas ? llamadasFiltradas.length : entradasFiltradas.length;

  if (total === 0) {
    return (
      <div className="panel-inset flex flex-col items-center gap-3 rounded-2xl px-5 py-10 text-center sm:px-6 sm:py-12">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/20 dark:text-sky-300 dark:ring-sky-400/20">
          <SearchX className="h-6 w-6" />
        </span>
        <p className="max-w-sm text-sm text-ink-muted">
          {terminoBusqueda
            ? `No se encontraron registros para "${terminoBusqueda}".`
            : esVistaLlamadas
              ? 'No hay llamadas registradas con estos filtros.'
              : 'No hay entradas de taller con los filtros seleccionados.'}
        </p>
        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={onLimpiarFiltros}
            className="cursor-pointer rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/15 dark:border-sky-400/30 dark:text-sky-300 dark:hover:bg-sky-500/20"
          >
            Limpiar búsqueda y filtros
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5 sm:space-y-3">
      {esVistaLlamadas
        ? llamadasFiltradas.map((item, indice) => (
            <div
              key={item.id}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(indice, 8) * 40}ms` }}
            >
              <TarjetaLlamada
                llamada={item}
                onAlternarEstado={onAlternarEstadoLlamada}
                onEditar={onEditarLlamada}
                onEliminar={onEliminarLlamada}
              />
            </div>
          ))
        : entradasFiltradas.map((item, indice) => (
            <div
              key={item.id}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(indice, 8) * 40}ms` }}
            >
              <TarjetaEntrada
                entrada={item}
                onAlternarEstado={onAlternarEstadoEntrada}
                onEditar={onEditarEntrada}
                onEliminar={onEliminarEntrada}
              />
            </div>
          ))}
    </div>
  );
}
