import { useEffect, useState } from 'react';

interface DiapositivaVertical {
  id: string;
  src: string;
  alt: string;
  titulo: string;
  rol: string;
}

const DIAPOSITIVAS_VERTICALES: DiapositivaVertical[] = [
  {
    id: 'taller-pc',
    // La imagen del carrusel está en public/ y en formato WebP
    src: '/public_taller-pc.webp',
    alt: 'Hardware y mantenimiento de ordenadores',
    titulo: 'Taller Hardware',
    rol: 'Montaje y reparación',
  },
  {
    id: 'redes',
    src: '/redes.webp',
    alt: 'Infraestructura de redes y telecomunicaciones',
    titulo: 'Telecom y Redes',
    rol: 'Conectividad y servidores',
  },
];

export function CarruselLateral() {
  const [indiceActual, setIndiceActual] = useState(0);

  useEffect(() => {
    const intervalo = window.setInterval(() => {
      setIndiceActual((prev) => (prev + 1) % DIAPOSITIVAS_VERTICALES.length);
    }, 3800);

    return () => window.clearInterval(intervalo);
  }, []);

  const activa = DIAPOSITIVAS_VERTICALES[indiceActual];

  return (
    <aside
      aria-label="Marca y equipo técnico"
      className="fixed left-0 right-0 top-0 z-20 flex h-20 select-none flex-row items-center justify-between gap-2.5 border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-xl shadow-black/5 backdrop-blur-xl sm:bottom-0 sm:right-auto sm:h-auto sm:w-40 sm:flex-col sm:justify-between sm:gap-0 sm:border-b-0 sm:border-r sm:px-2.5 sm:py-4"
    >
      {/* Lockup de marca: Millenium Innova + DNT Soluciones Informáticas */}
      <div className="relative flex shrink-0 items-center gap-2 overflow-hidden rounded-2xl border border-white/10 bg-[#10243f] px-2 py-1.5 shadow-lg shadow-slate-950/25 sm:hidden">
        <div className="h-9 w-9 overflow-hidden rounded-lg border border-white/15 bg-white/5">
          <img
            src="/Milleium.webp"
            alt="Millenium Innova"
            width={448}
            height={448}
            decoding="async"
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/israelGta.webp';
            }}
          />
        </div>
        <span className="h-7 w-px bg-white/15" />
        <img
          src="/dnt-soluciones.webp"
          alt="DNT Soluciones Informáticas"
          width={240}
          height={68}
          decoding="async"
          className="h-6 w-auto max-w-[88px] object-contain"
        />
      </div>

      <div className="relative hidden w-full flex-col items-center gap-2.5 overflow-hidden rounded-2xl border border-white/10 bg-[#10243f] px-2.5 py-3 shadow-lg shadow-slate-950/30 sm:flex">
        <div
          aria-hidden="true"
          className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/50 to-transparent"
        />
        <div className="h-14 w-14 overflow-hidden rounded-xl border border-white/15 bg-white/5 shadow-inner">
          <img
            src="/Milleium.webp"
            alt="Millenium Innova"
            width={448}
            height={448}
            decoding="async"
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/israelGta.webp';
            }}
          />
        </div>
        <span className="text-center text-[9px] font-semibold uppercase leading-tight tracking-[0.18em] text-sky-200/90">
          Millenium Innova
        </span>
        <span aria-hidden="true" className="h-px w-full bg-white/10" />
        <img
          src="/dnt-soluciones.webp"
          alt="DNT Soluciones Informáticas"
          width={240}
          height={68}
          decoding="async"
          className="h-auto w-full max-w-[126px] object-contain"
        />
      </div>

      {/* Carrusel: franja compacta en móvil, tramo vertical completo en escritorio */}
      <div className="relative flex h-14 flex-1 flex-row overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-inset)] sm:my-3 sm:h-auto sm:w-full sm:flex-col">
        <div className="relative h-full w-full flex-1 overflow-hidden">
          {/* En móvil desliza en horizontal (translateX), en escritorio en vertical (translateY) */}
          <div
            className="flex h-full w-full flex-row transition-transform duration-700 ease-in-out -translate-x-[var(--slide-x)] sm:-translate-y-[var(--slide-y)] sm:translate-x-0 sm:flex-col"
            style={
              {
                '--slide-x': `${indiceActual * 100}%`,
                '--slide-y': `${indiceActual * 100}%`,
              } as React.CSSProperties
            }
          >
            {DIAPOSITIVAS_VERTICALES.map((slide) => (
              <div
                key={slide.id}
                className="relative flex h-full min-w-full shrink-0 items-center bg-[var(--surface-inset)] sm:min-w-0"
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  width={400}
                  height={535}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/Milleium.webp';
                  }}
                  className="h-full w-14 shrink-0 object-cover object-top sm:w-full"
                />

                {/* Texto en móvil junto a la miniatura; en escritorio superpuesto abajo */}
                <div className="min-w-0 flex-1 px-2.5 py-1 text-left sm:absolute sm:inset-x-0 sm:bottom-0 sm:flex-none sm:bg-gradient-to-t sm:from-[var(--brand-navy)] sm:via-[var(--brand-navy)]/85 sm:to-transparent sm:p-2 sm:text-center">
                  <p className="truncate text-[11px] font-semibold leading-tight text-ink sm:text-white">
                    {slide.titulo}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] leading-tight text-ink-muted sm:text-sky-200/90">
                    {slide.rol}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Indicadores del carrusel */}
        <div className="flex shrink-0 flex-col items-center justify-center gap-1.5 border-l border-[var(--border)] bg-[var(--surface-soft)] px-2 sm:flex-row sm:border-l-0 sm:border-t sm:px-0 sm:py-2">
          {DIAPOSITIVAS_VERTICALES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setIndiceActual(idx)}
              aria-label={`Ver ${slide.titulo}`}
              aria-current={idx === indiceActual}
              className={`cursor-pointer rounded-full transition-all ${
                idx === indiceActual
                  ? 'h-4 w-1.5 bg-sky-500 shadow-[0_0_10px_rgba(56,189,248,0.7)] sm:h-1.5 sm:w-5 dark:bg-sky-400'
                  : 'h-1.5 w-1.5 bg-[var(--ink-faint)]/50 hover:bg-[var(--ink-muted)]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Pie discreto: solo visible en escritorio para no saturar móvil */}
      <div className="hidden w-full shrink-0 px-1 text-center sm:block">
        <p className="truncate text-[10px] font-medium leading-tight text-ink-soft">
          {activa.titulo}
        </p>
        <p className="mt-0.5 text-[9px] uppercase tracking-widest text-ink-faint">
          IT · 24/7
        </p>
      </div>
    </aside>
  );
}
