import { Layers, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { EntradaTaller } from '../type/control-it';

interface TarjetasMetricasProps {
  entradas: EntradaTaller[];
  cargando?: boolean;
}

export function TarjetasMetricas({ entradas, cargando = false }: TarjetasMetricasProps) {
  if (cargando) {
    return (
      <section
        aria-label="Métricas del taller"
        aria-busy="true"
        className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-6 sm:gap-4 lg:grid-cols-4"
      >
        {Array.from({ length: 4 }).map((_, indice) => (
          <div
            key={indice}
            className="glass relative overflow-hidden rounded-2xl p-3.5 sm:p-4"
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="skeleton h-2.5 w-20 max-w-full rounded-full" />
                <div className="skeleton h-7 w-12 rounded-lg" />
              </div>
              <div className="skeleton h-10 w-10 shrink-0 rounded-xl sm:h-11 sm:w-11" />
            </div>
            <div className="skeleton mt-3 h-1 w-10 rounded-full" />
          </div>
        ))}
      </section>
    );
  }

  const total = entradas.length;
  const enProceso = entradas.filter((item) => item.estado === 'En proceso').length;
  const finalizadas = entradas.filter((item) => item.estado === 'Finalizada').length;
  // Solo las activas: una entrada finalizada ya no requiere atención prioritaria.
  const prioridadAlta = entradas.filter(
    (item) => item.prioridad === 'Alta' && item.estado !== 'Finalizada'
  ).length;

  const metricas = [
    {
      etiqueta: 'Total Registros',
      valor: total,
      icono: Layers,
      estilosIcono:
        'bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/30',
      estilosValor: 'text-ink',
      barra: 'bg-sky-500 dark:bg-sky-400',
    },
    {
      etiqueta: 'En Proceso',
      valor: enProceso,
      icono: Clock,
      estilosIcono:
        'bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/30',
      estilosValor: 'text-amber-700 dark:text-amber-300',
      barra: 'bg-amber-500 dark:bg-amber-400',
    },
    {
      etiqueta: 'Finalizadas',
      valor: finalizadas,
      icono: CheckCircle2,
      estilosIcono:
        'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30',
      estilosValor: 'text-emerald-700 dark:text-emerald-300',
      barra: 'bg-emerald-500 dark:bg-emerald-400',
    },
    {
      etiqueta: 'Prioridad Alta',
      valor: prioridadAlta,
      icono: AlertTriangle,
      estilosIcono:
        'bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30',
      estilosValor: 'text-rose-700 dark:text-rose-300',
      barra: 'bg-rose-500 dark:bg-rose-400',
    },
  ];

  return (
    <section
      aria-label="Métricas del taller"
      className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-6 sm:gap-4 lg:grid-cols-4"
    >
      {metricas.map(({ etiqueta, valor, icono: Icono, estilosIcono, estilosValor, barra }, indice) => (
        <div
          key={etiqueta}
          className="glass card-hover group relative animate-fade-up overflow-hidden rounded-2xl p-3.5 sm:p-4"
          style={{ animationDelay: `${indice * 55}ms` }}
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-ink-muted sm:text-[11px]">
                {etiqueta}
              </p>
              <p className={`mt-1 text-2xl font-bold tracking-tight sm:text-3xl ${estilosValor}`}>
                {valor}
              </p>
            </div>
            <span
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 transition-transform duration-300 group-hover:scale-110 sm:h-11 sm:w-11 ${estilosIcono}`}
            >
              <Icono className="h-5 w-5" />
            </span>
          </div>
          <span className={`mt-3 block h-1 w-10 rounded-full opacity-80 ${barra}`} />
        </div>
      ))}
    </section>
  );
}
