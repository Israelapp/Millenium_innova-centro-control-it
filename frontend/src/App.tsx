import { useState } from 'react';
import { AlertCircle, Laptop, PhoneCall } from 'lucide-react';
import { CarruselLateral } from './components/CarruselLateral';
import { CabeceraApp } from './components/CabeceraApp';
import { ModalNuevaEntrada, type EntradaConEdicion } from './components/ModalNuevaEntrada';
import { ModalNuevaLlamada } from './components/ModalNuevaLlamada';
import { BarraFiltros } from './components/BarraFiltros';
import { TarjetasMetricas } from './components/TarjetasMetricas';
import { ListadoRegistros } from './components/ListadoRegistros';
import { useEntradasTaller } from './hook/useEntradaTaller';
import { useLlamadasTaller, type LlamadaTaller } from './hook/useLLamada';
import { useFiltrosTaller } from './hook/useFiltrosTaller';
import { useTema } from './hook/useTema';
import { exportarWord, exportarPDF } from './utils/exportarDatos';
import './App.css';

type VistaActiva = 'taller' | 'llamadas';

function App() {
  const {
    entradas,
    cargando: cargandoEntradas,
    error: errorEntradas,
    agregarEntrada,
    editarEntrada,
    alternarEstado,
    eliminarEntrada,
    restaurarDatosEjemplo,
  } = useEntradasTaller();

  const {
    llamadas,
    cargando: cargandoLlamadas,
    error: errorLlamadas,
    agregarLlamada,
    editarLlamada,
    alternarEstadoLlamada,
    eliminarLlamada,
  } = useLlamadasTaller();

  const { tema, setTema } = useTema();

  const [vistaActiva, setVistaActiva] = useState<VistaActiva>('taller');
  const [modalEntradaAbierto, setModalEntradaAbierto] = useState(false);
  const [entradaEnEdicion, setEntradaEnEdicion] = useState<EntradaConEdicion | null>(null);
  const [modalLlamadaAbierto, setModalLlamadaAbierto] = useState(false);
  const [llamadaEnEdicion, setLlamadaEnEdicion] = useState<LlamadaTaller | null>(null);

  const esVistaLlamadas = vistaActiva === 'llamadas';

  const {
    filtroActual,
    setFiltroActual,
    filtroTecnico,
    setFiltroTecnico,
    filtroPrioridad,
    setFiltroPrioridad,
    terminoBusqueda,
    setTerminoBusqueda,
    limpiarFiltros,
    hayFiltrosActivos,
    entradasFiltradas,
    llamadasFiltradas,
    elementosMetricas,
    totalFiltrados,
  } = useFiltrosTaller({ vistaActiva, entradas, llamadas });

  const abrirNuevaEntrada = () => {
    setEntradaEnEdicion(null);
    setModalEntradaAbierto(true);
  };

  const abrirEditarEntrada = (entrada: EntradaConEdicion) => {
    setEntradaEnEdicion(entrada);
    setModalEntradaAbierto(true);
  };

  const manejarActualizarEntrada = (actualizada: EntradaConEdicion) => {
    void editarEntrada(actualizada.id, actualizada);
  };

  const abrirNuevaLlamada = () => {
    setLlamadaEnEdicion(null);
    setModalLlamadaAbierto(true);
  };

  const abrirEditarLlamada = (llamada: LlamadaTaller) => {
    setLlamadaEnEdicion(llamada);
    setModalLlamadaAbierto(true);
  };

  const manejarActualizarLlamada = (actualizada: LlamadaTaller) => {
    void editarLlamada(actualizada.id, actualizada);
  };

  const manejarExportarWord = () =>
    esVistaLlamadas
      ? void exportarWord(llamadasFiltradas, 'Llamadas', 'llamadas-taller')
      : void exportarWord(entradasFiltradas, 'Entradas de Taller', 'entradas-taller');

  const manejarExportarPDF = () =>
    esVistaLlamadas
      ? void exportarPDF(llamadasFiltradas, 'Llamadas', 'llamadas-taller')
      : void exportarPDF(entradasFiltradas, 'Entradas de Taller', 'entradas-taller');

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-app text-ink">
      {/* Fondo aurora animado, adaptado a cada tema */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="aurora-a animate-drift absolute -left-32 -top-40 h-[32rem] w-[32rem] rounded-full blur-[120px]" />
        <div className="aurora-b animate-drift-slow absolute -right-40 top-1/3 h-[34rem] w-[34rem] rounded-full blur-[130px]" />
        <div className="aurora-c animate-drift absolute bottom-[-12rem] left-1/3 h-[30rem] w-[30rem] rounded-full blur-[130px]" />
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-grid opacity-70" />

      {/* Marca de agua en toda la página */}
      <div
        aria-hidden="true"
        className="watermark pointer-events-none fixed inset-0 z-0 select-none"
        style={{
          backgroundImage: "url('/Milleium.png')",
          backgroundRepeat: 'repeat',
          backgroundSize: '210px 210px',
          backgroundPosition: '0 0',
        }}
      />

      {/* Franja superior en móvil y barra vertical izquierda en escritorio */}
      <CarruselLateral />

      {/* Contenedor desplazado abajo en móvil y a la derecha en escritorio */}
      <div className="relative z-10 px-3 pb-8 pt-24 sm:pl-44 sm:pr-6 sm:pt-6 lg:pr-8">
        <div className="mx-auto max-w-6xl animate-fade-up">
          <CabeceraApp
            esVistaLlamadas={esVistaLlamadas}
            totalFiltrados={totalFiltrados}
            tema={tema}
            onCambiarTema={setTema}
            onExportarWord={manejarExportarWord}
            onExportarPDF={manejarExportarPDF}
            onRestaurarDatos={restaurarDatosEjemplo}
            onAbrirNuevaLlamada={abrirNuevaLlamada}
            onAbrirNuevaEntrada={abrirNuevaEntrada}
          />

          {(errorEntradas || errorLlamadas) && (
            <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 backdrop-blur dark:text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorEntradas ?? errorLlamadas}</span>
            </div>
          )}

          {(cargandoEntradas || cargandoLlamadas) && (
            <div className="glass-soft mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-ink-muted">
              <span className="h-2 w-2 animate-pulse-dot rounded-full bg-sky-500 dark:bg-sky-400" />
              Sincronizando datos con el servidor...
            </div>
          )}

          {/* Navegación segmentada */}
          <nav
            aria-label="Vistas del panel"
            className="glass-soft mb-5 grid w-full grid-cols-2 gap-1.5 rounded-2xl p-1.5 sm:mb-6 sm:inline-flex sm:w-fit"
          >
            <button
              type="button"
              onClick={() => setVistaActiva('taller')}
              aria-current={!esVistaLlamadas ? 'page' : undefined}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 sm:px-4 ${
                !esVistaLlamadas
                  ? 'btn-primary text-white'
                  : 'text-ink-muted hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]'
              }`}
            >
              <Laptop className="h-4 w-4 shrink-0" />
              <span className="min-w-0">
                <span className="sm:hidden">Taller</span>
                <span className="hidden sm:inline">Entradas de Taller</span>
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  !esVistaLlamadas ? 'bg-white/20' : 'bg-[var(--surface-inset)] text-ink-muted'
                }`}
              >
                {entradas.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setVistaActiva('llamadas')}
              aria-current={esVistaLlamadas ? 'page' : undefined}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 sm:px-4 ${
                esVistaLlamadas
                  ? 'btn-accent text-white'
                  : 'text-ink-muted hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]'
              }`}
            >
              <PhoneCall className="h-4 w-4 shrink-0" />
              <span className="min-w-0 truncate">Llamadas</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  esVistaLlamadas ? 'bg-white/20' : 'bg-[var(--surface-inset)] text-ink-muted'
                }`}
              >
                {llamadas.length}
              </span>
            </button>
          </nav>

          <TarjetasMetricas entradas={elementosMetricas} />

          <div className="glass rounded-3xl p-3.5 sm:p-6">
            <BarraFiltros
              totalFiltrados={totalFiltrados}
              terminoBusqueda={terminoBusqueda}
              onBusquedaChange={setTerminoBusqueda}
              filtroActual={filtroActual}
              onFiltroChange={setFiltroActual}
              filtroTecnico={filtroTecnico}
              onFiltroTecnicoChange={setFiltroTecnico}
              filtroPrioridad={filtroPrioridad}
              onFiltroPrioridadChange={setFiltroPrioridad}
            />

            <ListadoRegistros
              esVistaLlamadas={esVistaLlamadas}
              terminoBusqueda={terminoBusqueda}
              hayFiltrosActivos={hayFiltrosActivos}
              onLimpiarFiltros={limpiarFiltros}
              entradasFiltradas={entradasFiltradas}
              llamadasFiltradas={llamadasFiltradas}
              onAlternarEstadoEntrada={alternarEstado}
              onEditarEntrada={abrirEditarEntrada}
              onEliminarEntrada={eliminarEntrada}
              onAlternarEstadoLlamada={alternarEstadoLlamada}
              onEditarLlamada={abrirEditarLlamada}
              onEliminarLlamada={eliminarLlamada}
            />
          </div>

          <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-ink-faint">
            <span>
              © {new Date().getFullYear()} Millenium Innova · DN Soluciones Informáticas
            </span>
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Soporte IT · 24/7
            </span>
          </footer>
        </div>
      </div>

      <ModalNuevaEntrada
        isOpen={modalEntradaAbierto}
        onClose={() => {
          setModalEntradaAbierto(false);
          setEntradaEnEdicion(null);
        }}
        onAddEntrada={agregarEntrada}
        onUpdateEntrada={manejarActualizarEntrada}
        entradaAEditar={entradaEnEdicion}
      />

      <ModalNuevaLlamada
        isOpen={modalLlamadaAbierto}
        onClose={() => {
          setModalLlamadaAbierto(false);
          setLlamadaEnEdicion(null);
        }}
        onAddLlamada={agregarLlamada}
        onUpdateLlamada={manejarActualizarLlamada}
        llamadaAEditar={llamadaEnEdicion}
      />
    </div>
  );
}

export default App;
