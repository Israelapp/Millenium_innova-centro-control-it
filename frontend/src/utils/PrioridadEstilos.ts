import type { Prioridad } from "../type/control-it";

export interface EstiloPrioridad {
  badge: string;
  borde: string;
  etiqueta: string;
}

export const ESTILOS_PRIORIDAD: Record<Prioridad, EstiloPrioridad> = {
  Baja: {
    etiqueta: "Baja",
    badge:
      "bg-emerald-500/10 text-emerald-700 border border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    borde: "border-l-4 border-l-emerald-500",
  },
  Media: {
    etiqueta: "Media",
    badge:
      "bg-amber-500/10 text-amber-700 border border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    borde: "border-l-4 border-l-amber-500",
  },
  Alta: {
    etiqueta: "Alta",
    badge:
      "bg-orange-500/10 text-orange-700 border border-orange-500/25 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30",
    borde: "border-l-4 border-l-orange-500",
  },
  Urgente: {
    etiqueta: "Urgente",
    badge:
      "bg-red-500/10 text-red-700 border border-red-500/30 font-semibold dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/40",
    borde: "border-l-4 border-l-red-500",
  },
};
