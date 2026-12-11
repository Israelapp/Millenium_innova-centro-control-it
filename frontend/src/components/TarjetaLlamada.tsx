import {
  CheckCircle2,
  Clock,
  Phone,
  Building2,
  UserCheck,
  UserX,
  Pencil,
  Trash2,
  History,
} from 'lucide-react';
import type { LlamadaTaller } from '../hook/useLLamada';
import type { Prioridad } from '../type/control-it';
import { BotonConfirmar } from './BotonConfirmar';
import { ESTILOS_PRIORIDAD } from '../utils/PrioridadEstilos';

interface TarjetaLlamadaProps {
  llamada: LlamadaTaller;
  onAlternarEstado: (id: string) => void;
  onEditar: (llamada: LlamadaTaller) => void;
  onEliminar: (id: string) => void;
}

type EstiloPrioridad = (typeof ESTILOS_PRIORIDAD)[Prioridad];

const ESTILO_PRIORIDAD_POR_DEFECTO: EstiloPrioridad = {
  borde: 'border-l-4 border-l-slate-400 dark:border-l-slate-500',
  badge: 'bg-slate-500/10 text-slate-600 border border-slate-500/20 dark:bg-slate-800 dark:text-slate-300',
  etiqueta: 'Normal',
};

export function TarjetaLlamada({
  llamada,
  onAlternarEstado,
  onEditar,
  onEliminar,
}: TarjetaLlamadaProps) {
  const esFinalizada = llamada.estado === 'Finalizada';

  const estiloPrioridad: EstiloPrioridad =
    llamada.prioridad in ESTILOS_PRIORIDAD
      ? ESTILOS_PRIORIDAD[llamada.prioridad as Prioridad]
      : {
          ...ESTILO_PRIORIDAD_POR_DEFECTO,
          etiqueta: llamada.prioridad || ESTILO_PRIORIDAD_POR_DEFECTO.etiqueta,
        };

  return (
    <div
      className={`glass card-hover group relative overflow-hidden rounded-2xl p-3.5 sm:p-5 ${estiloPrioridad.borde}`}
    >
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700 ring-1 ring-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20">
              {llamada.id}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${estiloPrioridad.badge}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {estiloPrioridad.etiqueta}
            </span>
            <span className="text-xs text-ink-faint">{llamada.fecha}</span>
          </div>

          <h3 className="text-[15px] font-semibold text-ink sm:text-base">
            <span className="font-normal text-ink-faint">Cliente:</span> {llamada.cliente}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-muted sm:text-sm">
            <span className="flex items-center gap-1.5 text-ink-soft">
              <Phone className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              {llamada.telefono}
            </span>

            {llamada.empresa && (
              <span className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-ink-faint" />
                {llamada.empresa}
              </span>
            )}

            {llamada.tecnicoAsignado ? (
              <span className="flex items-center gap-1.5 text-ink-soft">
                <UserCheck className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                {llamada.tecnicoAsignado}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400/90">
                <UserX className="h-3.5 w-3.5" />
                Sin asignar
              </span>
            )}
          </div>

          <p className="panel-inset rounded-xl px-3 py-2 text-xs text-ink-muted">
            {llamada.motivo}
          </p>

          {llamada.ultimaEdicion && (
            <p className="flex items-center gap-1.5 pt-0.5 text-[11px] text-sky-700/80 dark:text-sky-300/90">
              <History className="h-3 w-3 shrink-0 text-sky-600 dark:text-sky-400" />
              Editado por {llamada.ultimaEdicion.tecnico} · {llamada.ultimaEdicion.fecha}
            </p>
          )}
        </div>

        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={() => onAlternarEstado(llamada.id)}
            title="Haz clic para cambiar el estado"
            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold ring-1 ring-inset transition sm:flex-none sm:py-1.5 ${
              esFinalizada
                ? 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 hover:bg-emerald-500/15 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30 dark:hover:bg-emerald-500/25'
                : 'bg-amber-500/10 text-amber-700 ring-amber-500/25 hover:bg-amber-500/15 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/30 dark:hover:bg-amber-500/25'
            }`}
          >
            {esFinalizada ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Clock className="h-3.5 w-3.5" />
            )}
            {llamada.estado}
          </button>

          <button
            type="button"
            onClick={() => onEditar(llamada)}
            title="Editar llamada"
            aria-label={`Editar ${llamada.id}`}
            className="icon-btn p-3 hover:bg-indigo-500/10 hover:text-indigo-700 sm:p-2 dark:hover:text-indigo-300"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <BotonConfirmar
            onConfirmar={() => onEliminar(llamada.id)}
            textoConfirmar="¿Borrar?"
            title="Eliminar llamada"
            className="icon-btn p-3 hover:bg-rose-500/10 hover:text-rose-600 sm:p-2 dark:hover:text-rose-400"
            claseConfirmar="rounded-xl bg-rose-500 px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-rose-500/25"
          >
            <Trash2 className="h-4 w-4" />
          </BotonConfirmar>
        </div>
      </div>
    </div>
  );
}
