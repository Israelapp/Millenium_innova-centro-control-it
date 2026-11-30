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
    id: 'israel',
    src: '/israelGta.png',
    alt: 'Israel Castillo - Soporte IT y Sistemas',
    titulo: 'Israel Castillo',
    rol: 'Soporte IT y Sistemas',
  },
  {
    id: 'taller-pc',
    // Si renombras el archivo en public/ a taller-pc.jpg, cámbialo aquí a '/taller-pc.jpg'
    src: '/public_taller-pc.jpg',
    alt: 'Hardware y mantenimiento de ordenadores',
    titulo: 'Taller Hardware',
    rol: 'Montaje y reparación',
  },
  {
    id: 'redes',
    src: '/redes.jpg',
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
      className="fixed top-0 left-0 right-0 h-20 sm:right-auto sm:bottom-0 sm:h-auto sm:w-36 z-20 bg-slate-950/95 border-b sm:border-b-0 sm:border-r border-sky-500/35 flex flex-row sm:flex-col justify-between items-center py-2 px-3 sm:py-4 sm:px-2.5 shadow-2xl select-none gap-2.5 sm:gap-0"
    >
      {/* Logo fijo: a la izquierda en móvil, arriba en escritorio */}
      <div className="flex flex-row sm:flex-col items-center gap-2 sm:gap-1.5 shrink-0">
        <div className="w-12 h-12 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-sky-400/40 bg-slate-900 shadow-md shadow-sky-950/70 flex items-center justify-center">
          <img
            src="/Milleium.png"
            alt="Millenium Innova"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/israelGta.png';
            }}
          />
        </div>
        <span className="text-[10px] font-bold tracking-wider uppercase text-sky-400 text-left sm:text-center leading-tight">
          Millenium Innova
        </span>
      </div>

      {/* Carrusel: franja compacta en móvil, tramo vertical completo en escritorio */}
      <div className="flex-1 h-14 sm:h-auto sm:w-full sm:my-3 rounded-xl overflow-hidden border border-slate-800 bg-slate-900/90 relative flex flex-row sm:flex-col">
        <div className="flex-1 h-full w-full overflow-hidden relative">
          {/* En móvil desliza en horizontal (translateX), en escritorio en vertical (translateY) */}
          <div
            className="w-full h-full flex flex-row sm:flex-col transition-transform duration-700 ease-in-out -translate-x-[var(--slide-x)] sm:translate-x-0 sm:-translate-y-[var(--slide-y)]"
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
                className="w-full h-full min-w-full sm:min-w-0 relative shrink-0 bg-slate-950 flex items-center"
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/Milleium.png';
                  }}
                  className="w-14 sm:w-full h-full object-cover object-top shrink-0"
                />

                {/* Texto en móvil junto a la miniatura; en escritorio superpuesto abajo */}
                <div className="flex-1 px-2.5 py-1 text-left sm:text-center sm:flex-none sm:absolute sm:inset-x-0 sm:bottom-0 sm:bg-gradient-to-t sm:from-slate-950 sm:via-slate-950/85 sm:to-transparent sm:p-2 min-w-0">
                  <p className="text-[11px] font-semibold text-white leading-tight truncate">
                    {slide.titulo}
                  </p>
                  <p className="text-[10px] text-sky-300/90 leading-tight truncate mt-0.5">
                    {slide.rol}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Indicadores del carrusel */}
        <div className="px-2 sm:px-0 sm:py-2 bg-slate-950/90 border-l sm:border-l-0 sm:border-t border-slate-800 flex flex-col sm:flex-row justify-center items-center gap-1.5 shrink-0">
          {DIAPOSITIVAS_VERTICALES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setIndiceActual(idx)}
              aria-label={`Ver ${slide.titulo}`}
              className={`rounded-full transition-all cursor-pointer ${
                idx === indiceActual
                  ? 'h-4 w-1.5 sm:h-1.5 sm:w-5 bg-sky-400'
                  : 'h-1.5 w-1.5 bg-slate-600 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Pie discreto: solo visible en escritorio para no saturar móvil */}
      <div className="hidden sm:block text-center shrink-0 w-full px-1">
        <p className="text-[10px] font-medium text-slate-300 leading-tight truncate">
          {activa.titulo}
        </p>
        <p className="text-[9px] text-slate-500 uppercase tracking-widest mt-0.5">
          IT · 24/7
        </p>
      </div>
    </aside>
  );
}