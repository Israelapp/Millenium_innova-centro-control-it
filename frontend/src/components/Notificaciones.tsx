import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type TipoNotificacion = 'exito' | 'error' | 'info';

export interface Notificacion {
  id: number;
  tipo: TipoNotificacion;
  mensaje: string;
  detalle?: string;
}

const DURACION: Record<TipoNotificacion, number> = {
  exito: 4200,
  info: 4200,
  error: 7000,
};

const ESTILOS: Record<
  TipoNotificacion,
  { icono: typeof CheckCircle2; iconoClase: string; borde: string }
> = {
  exito: {
    icono: CheckCircle2,
    iconoClase: 'text-emerald-600 dark:text-emerald-400',
    borde: 'border-l-4 border-l-emerald-500',
  },
  error: {
    icono: AlertCircle,
    iconoClase: 'text-rose-600 dark:text-rose-400',
    borde: 'border-l-4 border-l-rose-500',
  },
  info: {
    icono: Info,
    iconoClase: 'text-sky-600 dark:text-sky-400',
    borde: 'border-l-4 border-l-sky-500',
  },
};

interface NotificacionesProps {
  notificaciones: Notificacion[];
  onCerrar: (id: number) => void;
}

export function Notificaciones({ notificaciones, onCerrar }: NotificacionesProps) {
  if (notificaciones.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-3 bottom-3 z-[70] flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:items-end"
    >
      {notificaciones.map((notificacion) => (
        <ElementoNotificacion
          key={notificacion.id}
          notificacion={notificacion}
          onCerrar={onCerrar}
        />
      ))}
    </div>
  );
}

interface ElementoNotificacionProps {
  notificacion: Notificacion;
  onCerrar: (id: number) => void;
}

function ElementoNotificacion({ notificacion, onCerrar }: ElementoNotificacionProps) {
  const { id, tipo, mensaje, detalle } = notificacion;
  const { icono: Icono, iconoClase, borde } = ESTILOS[tipo];

  useEffect(() => {
    const temporizador = window.setTimeout(() => onCerrar(id), DURACION[tipo]);
    return () => window.clearTimeout(temporizador);
  }, [id, tipo, onCerrar]);

  return (
    <div
      role={tipo === 'error' ? 'alert' : 'status'}
      className={`glass animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-2xl border px-3.5 py-3 shadow-2xl sm:w-auto sm:min-w-[19rem] ${borde}`}
    >
      <Icono className={`mt-0.5 h-4 w-4 shrink-0 ${iconoClase}`} aria-hidden="true" />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug text-ink">{mensaje}</p>
        {detalle && (
          <p className="mt-0.5 break-words text-xs leading-snug text-ink-muted">{detalle}</p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onCerrar(id)}
        aria-label="Cerrar notificación"
        className="icon-btn -mr-1 -mt-1 shrink-0 p-1.5"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
