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
  onAlternarEstadoEntrada,
  onEditarEntrada,
  onEliminarEntrada,
  onAlternarEstadoLlamada,
  onEditarLlamada,
  onEliminarLlamada,
}: ListadoRegistrosProps) {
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
        ? llamadasFiltradas.map((item) => (
            <TarjetaLlamada
              key={item.id}
              llamada={item}
              onAlternarEstado={onAlternarEstadoLlamada}
              onEditar={onEditarLlamada}
              onEliminar={onEliminarLlamada}
            />
          ))
        : entradasFiltradas.map((item) => (
            <TarjetaEntrada
              key={item.id}
              entrada={item}
              onAlternarEstado={onAlternarEstadoEntrada}
              onEditar={onEditarEntrada}
              onEliminar={onEliminarEntrada}
            />
          ))}
    </div>
  );
}
