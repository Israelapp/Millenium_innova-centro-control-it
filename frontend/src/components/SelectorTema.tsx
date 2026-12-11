import { Monitor, Moon, Sun } from 'lucide-react';
import type { Tema } from '../hook/useTema';

interface SelectorTemaProps {
  tema: Tema;
  onCambiar: (tema: Tema) => void;
  className?: string;
}

const OPCIONES: Array<{ valor: Tema; etiqueta: string; Icono: typeof Sun }> = [
  { valor: 'claro', etiqueta: 'Modo claro', Icono: Sun },
  { valor: 'oscuro', etiqueta: 'Modo oscuro', Icono: Moon },
  { valor: 'sistema', etiqueta: 'Según el sistema', Icono: Monitor },
];

export function SelectorTema({ tema, onCambiar, className = '' }: SelectorTemaProps) {
  return (
    <div
      role="group"
      aria-label="Tema de la interfaz"
      className={`segmented flex shrink-0 items-center gap-0.5 rounded-full p-1 ${className}`}
    >
      {OPCIONES.map(({ valor, etiqueta, Icono }) => {
        const activo = tema === valor;

        return (
          <button
            key={valor}
            type="button"
            onClick={() => onCambiar(valor)}
            aria-pressed={activo}
            aria-label={etiqueta}
            title={etiqueta}
            className={`grid h-7 w-7 cursor-pointer place-items-center rounded-full transition-all duration-200 sm:h-8 sm:w-8 ${
              activo
                ? 'bg-[var(--surface-strong)] text-[var(--accent)] shadow-sm ring-1 ring-[var(--border)]'
                : 'text-[var(--ink-faint)] hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]'
            }`}
          >
            <Icono className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.1} />
          </button>
        );
      })}
    </div>
  );
}
