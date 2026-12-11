import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { TECNICOS_TALLER } from '../data/mockData';
import type { Prioridad } from '../type/control-it';

export type FiltroEstado = 'Todos' | 'En proceso' | 'Finalizada';
export type FiltroPrioridad = 'Todas' | Prioridad;

interface BarraFiltrosProps {
  totalFiltrados: number;
  terminoBusqueda: string;
  onBusquedaChange: (valor: string) => void;
  filtroActual: FiltroEstado;
  onFiltroChange: (filtro: FiltroEstado) => void;
  filtroTecnico: string;
  onFiltroTecnicoChange: (tecnico: string) => void;
  filtroPrioridad: FiltroPrioridad;
  onFiltroPrioridadChange: (prioridad: FiltroPrioridad) => void;
}

const FILTROS: FiltroEstado[] = ['Todos', 'En proceso', 'Finalizada'];
const PRIORIDADES: Prioridad[] = ['Baja', 'Media', 'Alta', 'Urgente'];

export function BarraFiltros({
  totalFiltrados,
  terminoBusqueda,
  onBusquedaChange,
  filtroActual,
  onFiltroChange,
  filtroTecnico,
  onFiltroTecnicoChange,
  filtroPrioridad,
  onFiltroPrioridadChange,
}: BarraFiltrosProps) {
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

  const filtrosAplicados =
    (filtroActual !== 'Todos' ? 1 : 0) +
    (filtroTecnico !== 'Todos' ? 1 : 0) +
    (filtroPrioridad !== 'Todas' ? 1 : 0);

  return (
    <div className="mb-4 flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:mb-6 sm:pb-5 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">Registros</h2>
          <span className="chip font-mono text-[11px] font-bold">{totalFiltrados}</span>
        </div>

        <button
          type="button"
          onClick={() => setFiltrosAbiertos((abierto) => !abierto)}
          aria-expanded={filtrosAbiertos}
          aria-controls="filtros-registros"
          className={`action-btn sm:hidden ${
            filtrosAbiertos || filtrosAplicados > 0
              ? 'border-[var(--accent)] text-[var(--accent)]'
              : ''
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
          {filtrosAplicados > 0 && (
            <span className="grid h-4 min-w-4 place-items-center rounded-full bg-sky-500 px-1 text-[10px] font-bold text-white dark:bg-sky-400 dark:text-slate-950">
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
            placeholder="Buscar por ID, cliente, equipo..."
            aria-label="Buscar registros"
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
          id="filtros-registros"
          className={`${
            filtrosAbiertos ? 'flex' : 'hidden'
          } flex-col gap-2.5 sm:flex sm:flex-row sm:flex-wrap sm:items-center`}
        >
          <select
            value={filtroTecnico}
            onChange={(e) => onFiltroTecnicoChange(e.target.value)}
            aria-label="Filtrar por técnico"
            className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm sm:w-auto sm:py-2"
          >
            <option value="Todos">Todos los técnicos</option>
            <option value="Sin asignar">Sin asignar</option>
            {TECNICOS_TALLER.map((tecnico) => (
              <option key={tecnico} value={tecnico}>
                {tecnico}
              </option>
            ))}
          </select>

          <select
            value={filtroPrioridad}
            onChange={(e) => onFiltroPrioridadChange(e.target.value as FiltroPrioridad)}
            aria-label="Filtrar por prioridad"
            className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm sm:w-auto sm:py-2"
          >
            <option value="Todas">Todas las prioridades</option>
            {PRIORIDADES.map((prioridad) => (
              <option key={prioridad} value={prioridad}>
                {prioridad}
              </option>
            ))}
          </select>

          <div className="segmented grid w-full grid-cols-3 gap-1 rounded-xl p-1 sm:inline-grid sm:w-auto">
            {FILTROS.map((filtro) => (
              <button
                key={filtro}
                type="button"
                onClick={() => onFiltroChange(filtro)}
                aria-pressed={filtroActual === filtro}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 sm:py-1.5 ${
                  filtroActual === filtro
                    ? 'btn-primary text-white'
                    : 'text-ink-muted hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {filtro}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
