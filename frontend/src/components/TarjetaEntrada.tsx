import {
  CheckCircle2,
  Clock,
  Laptop,
  Building2,
  UserCheck,
  UserX,
  Pencil,
  Trash2,
  History,
  Phone,
} from 'lucide-react';
import type { EntradaConEdicion } from './ModalNuevaEntrada';
import { BotonConfirmar } from './BotonConfirmar';
import { ESTILOS_PRIORIDAD } from '../utils/PrioridadEstilos';

interface TarjetaEntradaProps {
  entrada: EntradaConEdicion;
  onAlternarEstado: (id: string) => void;
  onEditar: (entrada: EntradaConEdicion) => void;
  onEliminar: (id: string) => void;
}

export function TarjetaEntrada({
  entrada,
  onAlternarEstado,
  onEditar,
  onEliminar,
}: TarjetaEntradaProps) {
  const esFinalizada = entrada.estado === 'Finalizada';
  const estiloPrioridad = ESTILOS_PRIORIDAD[entrada.prioridad];

  return (
    <div
      className={`glass card-hover group relative overflow-hidden rounded-2xl p-3.5 sm:p-5 ${estiloPrioridad.borde}`}
    >
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-sky-500/10 px-2 py-0.5 font-mono text-xs font-bold text-sky-700 ring-1 ring-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20">
              {entrada.id}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${estiloPrioridad.badge}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {estiloPrioridad.etiqueta}
            </span>
          </div>

          <h3 className="text-[15px] font-semibold text-ink sm:text-base">
            <span className="font-normal text-ink-faint">Cliente:</span> {entrada.cliente}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-muted sm:text-sm">
            {entrada.telefono && (
              <a
                href={`tel:${entrada.telefono.replace(/\s+/g, '')}`}
                className="flex items-center gap-1.5 hover:text-ink"
                title="Teléfono de contacto"
              >
                <Phone className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                {entrada.telefono}
              </a>
            )}
            <span className="flex items-center gap-1.5">
              <Laptop className="h-3.5 w-3.5 text-ink-faint" />
              {entrada.dispositivo}
            </span>
            <span className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-ink-faint" />
              {entrada.para}
            </span>
            {entrada.tecnicoAsignado ? (
              <span className="flex items-center gap-1.5 text-ink-soft">
                <UserCheck className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                {entrada.tecnicoAsignado}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400/90">
                <UserX className="h-3.5 w-3.5" />
                Sin asignar
              </span>
            )}
          </div>

          {(entrada.diagnostico || entrada.mantenimiento) && (
            <div className="panel-inset space-y-1 rounded-xl px-3 py-2 text-xs text-ink-soft">
              {entrada.diagnostico && (
                <p>
                  <span className="font-semibold text-amber-700 dark:text-amber-400">Falla:</span>{' '}
                  {entrada.diagnostico}
                </p>
              )}
              {entrada.mantenimiento && (
                <p>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Resolución:
                  </span>{' '}
                  {entrada.mantenimiento}
                </p>
              )}
            </div>
          )}

          {entrada.ultimaEdicion && (
            <p className="flex items-center gap-1.5 pt-0.5 text-[11px] text-sky-700/80 dark:text-sky-300/90">
              <History className="h-3 w-3 shrink-0 text-sky-600 dark:text-sky-400" />
              Editado por {entrada.ultimaEdicion.tecnico} · {entrada.ultimaEdicion.fecha}
            </p>
          )}
        </div>

        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={() => onAlternarEstado(entrada.id)}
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
            {entrada.estado}
          </button>

          <button
            type="button"
            onClick={() => onEditar(entrada)}
            title="Editar registro"
            aria-label={`Editar ${entrada.id}`}
            className="icon-btn p-3 hover:bg-sky-500/10 hover:text-sky-700 sm:p-2 dark:hover:text-sky-300"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <BotonConfirmar
            onConfirmar={() => onEliminar(entrada.id)}
            textoConfirmar="¿Borrar?"
            title="Eliminar registro"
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
