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
  borde: 'border-l-4 border-l-slate-500',
  badge: 'bg-slate-800 text-slate-300',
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
      className={`bg-slate-900 p-4 rounded-lg border border-slate-700 ${estiloPrioridad.borde} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow hover:border-slate-600 transition`}
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-indigo-400 font-mono font-bold text-sm">{llamada.id}</span>
          <span className={`text-xs px-2 py-0.5 rounded ${estiloPrioridad.badge}`}>
            Prioridad: {estiloPrioridad.etiqueta}
          </span>
          <span className="text-xs text-slate-500">{llamada.fecha}</span>
        </div>

        <h3 className="text-base font-medium">Cliente: {llamada.cliente}</h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
          <span className="flex items-center gap-1 text-slate-300">
            <Phone className="w-3.5 h-3.5 text-indigo-400" />
            {llamada.telefono}
          </span>

          {llamada.empresa && (
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-slate-500" />
              {llamada.empresa}
            </span>
          )}

          {llamada.tecnicoAsignado ? (
            <span className="flex items-center gap-1 text-slate-300">
              <UserCheck className="w-3.5 h-3.5 text-blue-400" />
              {llamada.tecnicoAsignado}
            </span>
          ) : (
            <span className="flex items-center gap-1 text-amber-400/90 font-medium">
              <UserX className="w-3.5 h-3.5" />
              Sin asignar
            </span>
          )}
        </div>

        <p className="text-xs text-slate-400 bg-slate-800/70 border border-slate-800 rounded px-2.5 py-1.5 mt-1">
          {llamada.motivo}
        </p>

        {llamada.ultimaEdicion && (
          <p className="text-[11px] text-sky-300/90 flex items-center gap-1 pt-0.5">
            <History className="w-3 h-3 shrink-0 text-sky-400" />
            Editado por {llamada.ultimaEdicion.tecnico} · {llamada.ultimaEdicion.fecha}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
        <button
          type="button"
          onClick={() => onAlternarEstado(llamada.id)}
          title="Haz clic para cambiar el estado"
          className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition ${
            esFinalizada
              ? 'bg-emerald-900/80 text-emerald-300 hover:bg-emerald-900 border border-emerald-700/50'
              : 'bg-amber-900/80 text-amber-300 hover:bg-amber-900 border border-amber-700/50'
          }`}
        >
          {esFinalizada ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <Clock className="w-3.5 h-3.5" />
          )}
          {llamada.estado}
        </button>

        <button
          type="button"
          onClick={() => onEditar(llamada)}
          title="Editar llamada"
          className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </button>

        <BotonConfirmar
          onConfirmar={() => onEliminar(llamada.id)}
          textoConfirmar="¿Borrar?"
          title="Eliminar llamada"
          className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg"
        >
          <Trash2 className="w-4 h-4" />
        </BotonConfirmar>
      </div>
    </div>
  );
}