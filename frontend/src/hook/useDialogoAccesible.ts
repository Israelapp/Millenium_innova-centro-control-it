import { useEffect, useRef } from 'react';

const SELECTOR_ENFOCABLES = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Gestiona el foco y la accesibilidad de un diálogo modal:
 * bloquea el scroll del body, atrapa el tabulador, cierra con Escape
 * y devuelve el foco al elemento que abrió el diálogo.
 */
export function useDialogoAccesible(abierto: boolean, alCerrar: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef(alCerrar);

  useEffect(() => {
    cerrarRef.current = alCerrar;
  }, [alCerrar]);

  useEffect(() => {
    if (!abierto) return;

    const panel = ref.current;
    const elementoPrevio = document.activeElement as HTMLElement | null;
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const obtenerEnfocables = () => {
      if (!panel) return [] as HTMLElement[];
      return [...panel.querySelectorAll<HTMLElement>(SELECTOR_ENFOCABLES)].filter(
        (elemento) => elemento.getClientRects().length > 0
      );
    };

    const focoInicial = panel?.querySelector<HTMLElement>(
      '[autofocus], input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
    );

    const temporizador = window.setTimeout(() => {
      (focoInicial ?? obtenerEnfocables()[0])?.focus({ preventScroll: true });
    }, 30);

    const alPulsarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        evento.preventDefault();
        cerrarRef.current();
        return;
      }

      if (evento.key !== 'Tab') return;

      const enfocables = obtenerEnfocables();
      if (enfocables.length === 0) {
        evento.preventDefault();
        return;
      }

      const primero = enfocables[0];
      const ultimo = enfocables[enfocables.length - 1];
      const activo = document.activeElement as HTMLElement | null;

      if (evento.shiftKey) {
        if (activo === primero || !panel?.contains(activo)) {
          evento.preventDefault();
          ultimo.focus();
        }
      } else if (activo === ultimo || !panel?.contains(activo)) {
        evento.preventDefault();
        primero.focus();
      }
    };

    window.addEventListener('keydown', alPulsarTecla);

    return () => {
      window.clearTimeout(temporizador);
      window.removeEventListener('keydown', alPulsarTecla);
      document.body.style.overflow = overflowPrevio;

      if (elementoPrevio && document.contains(elementoPrevio)) {
        elementoPrevio.focus({ preventScroll: true });
      }
    };
  }, [abierto]);

  return ref;
}
