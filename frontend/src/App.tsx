import { useCallback, useRef, useState } from 'react';
import { AlertCircle, Laptop, PhoneCall, ShoppingCart, Sparkles } from 'lucide-react';
import { AsistenteDiagnostico } from './components/AsistenteDiagnostico';
import { CarruselLateral } from './components/CarruselLateral';
import { CabeceraApp } from './components/CabeceraApp';
import { ModalNuevaEntrada, type EntradaConEdicion } from './components/ModalNuevaEntrada';
import { ModalNuevaLlamada } from './components/ModalNuevaLlamada';
import { ModalNuevoPedido } from './components/ModalNuevoPedido';
import { BarraFiltros } from './components/BarraFiltros';
import { BarraFiltrosPedidos } from './components/BarraFiltrosPedidos';
import { TarjetasMetricas } from './components/TarjetasMetricas';
import { TarjetasMetricasPedidos } from './components/TarjetasMetricasPedidos';
import { ListadoRegistros } from './components/ListadoRegistros';
import { ListadoPedidos } from './components/ListadoPedidos';
import {
  Notificaciones,
  type Notificacion,
  type TipoNotificacion,
} from './components/Notificaciones';
import { useEntradasTaller } from './hook/useEntradaTaller';
import { useLlamadasTaller, type LlamadaTaller } from './hook/useLLamada';
import { usePedidosTaller, siguienteEstadoPedido } from './hook/usePedidosTaller';
import { useFiltrosTaller } from './hook/useFiltrosTaller';
import { useFiltrosPedidos } from './hook/useFiltrosPedidos';
import { useTema } from './hook/useTema';
import { exportarWord, exportarPDF } from './utils/exportarDatos';
import type { EntradaTaller, PedidoTaller } from './type/control-it';
import './App.css';

type VistaActiva = 'taller' | 'llamadas' | 'pedidos' | 'asistente';

function describirError(err: unknown) {
  return err instanceof Error ? err.message : 'Error inesperado';
}

function App() {
  const {
    entradas,
    cargando: cargandoEntradas,
    error: errorEntradas,
    cargarEntradas,
    agregarEntrada,
    editarEntrada,
    alternarEstado,
    eliminarEntrada,
  } = useEntradasTaller();

  const {
    llamadas,
    cargando: cargandoLlamadas,
    error: errorLlamadas,
    cargarLlamadas,
    agregarLlamada,
    editarLlamada,
    alternarEstadoLlamada,
    eliminarLlamada,
  } = useLlamadasTaller();

  const {
    pedidos,
    cargando: cargandoPedidos,
    error: errorPedidos,
    cargarPedidos,
    agregarPedido,
    editarPedido,
    alternarEstadoItem,
    eliminarPedido,
  } = usePedidosTaller();

  const { tema, setTema } = useTema();

  const [vistaActiva, setVistaActiva] = useState<VistaActiva>('taller');
  const [modalEntradaAbierto, setModalEntradaAbierto] = useState(false);
  const [finalizandoEntrada, setFinalizandoEntrada] = useState(false);
  const [entradaEnEdicion, setEntradaEnEdicion] = useState<EntradaConEdicion | null>(null);
  const [modalLlamadaAbierto, setModalLlamadaAbierto] = useState(false);
  const [llamadaEnEdicion, setLlamadaEnEdicion] = useState<LlamadaTaller | null>(null);
  const [modalPedidoAbierto, setModalPedidoAbierto] = useState(false);
  const [pedidoEnEdicion, setPedidoEnEdicion] = useState<PedidoTaller | null>(null);

  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const idNotificacion = useRef(0);

  const notificar = useCallback(
    (tipo: TipoNotificacion, mensaje: string, detalle?: string) => {
      const id = ++idNotificacion.current;
      setNotificaciones((prev) => [...prev.slice(-2), { id, tipo, mensaje, detalle }]);
    },
    []
  );

  const cerrarNotificacion = useCallback((id: number) => {
    setNotificaciones((prev) => prev.filter((notificacion) => notificacion.id !== id));
  }, []);

  const esVistaLlamadas = vistaActiva === 'llamadas';
  const esVistaPedidos = vistaActiva === 'pedidos';
  const esVistaAsistente = vistaActiva === 'asistente';
  const esVistaTaller = !esVistaLlamadas && !esVistaPedidos && !esVistaAsistente;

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
    totalFiltrados: totalFiltradosVista,
  } = useFiltrosTaller({ vistaActiva, entradas, llamadas });

  const {
    filtroEstado,
    setFiltroEstado,
    filtroCategoria,
    setFiltroCategoria,
    terminoBusqueda: terminoBusquedaPedidos,
    setTerminoBusqueda: setTerminoBusquedaPedidos,
    limpiarFiltros: limpiarFiltrosPedidos,
    hayFiltrosActivos: hayFiltrosActivosPedidos,
    pedidosFiltrados,
    totalFiltrados: totalFiltradosPedidos,
  } = useFiltrosPedidos(pedidos);

  const totalFiltrados = esVistaPedidos ? totalFiltradosPedidos : totalFiltradosVista;

  const cargandoVista = esVistaPedidos
    ? cargandoPedidos
    : esVistaLlamadas
      ? cargandoLlamadas
      : cargandoEntradas;
  const totalVista = esVistaPedidos
    ? pedidos.length
    : esVistaLlamadas
      ? llamadas.length
      : entradas.length;
  const mostrandoEsqueletos = cargandoVista && totalVista === 0;

  const abrirNuevaEntrada = () => {
    setFinalizandoEntrada(false);
    setEntradaEnEdicion(null);
    setModalEntradaAbierto(true);
  };

  const abrirEditarEntrada = (entrada: EntradaConEdicion) => {
    setFinalizandoEntrada(false);
    setEntradaEnEdicion(entrada);
    setModalEntradaAbierto(true);
  };

  const manejarAgregarEntrada = async (nueva: EntradaTaller) => {
    await agregarEntrada(nueva);
    notificar('exito', 'Entrada registrada', `${nueva.cliente} · ${nueva.id}`);
  };

  const manejarActualizarEntrada = async (actualizada: EntradaConEdicion) => {
    await editarEntrada(actualizada.id, actualizada);
    notificar(
      'exito',
      actualizada.estado === 'Finalizada' && finalizandoEntrada
        ? 'Entrada finalizada'
        : 'Entrada actualizada',
      `${actualizada.cliente} · ${actualizada.id}`
    );
  };

  const manejarEliminarEntrada = async (id: string) => {
    try {
      await eliminarEntrada(id);
      notificar('exito', 'Entrada eliminada', id);
    } catch (err) {
      notificar('error', 'No se pudo eliminar la entrada', describirError(err));
    }
  };

  const manejarAlternarEstadoEntrada = async (id: string) => {
    const entrada = entradas.find((item) => item.id === id);
    // Finalizar pide la solución: se abre el formulario en modo finalizar.
    if (entrada?.estado === 'En proceso') {
      setEntradaEnEdicion(entrada);
      setFinalizandoEntrada(true);
      setModalEntradaAbierto(true);
      return;
    }
    if (
      entrada?.estado === 'Finalizada' &&
      !window.confirm(`¿Reabrir la entrada ${id}? Volverá a "En proceso" y saldrá de Finalizadas.`)
    ) {
      return;
    }
    try {
      await alternarEstado(id);
      notificar('info', 'Estado actualizado', id);
    } catch (err) {
      notificar('error', 'No se pudo cambiar el estado', describirError(err));
    }
  };

  const abrirNuevaLlamada = () => {
    setLlamadaEnEdicion(null);
    setModalLlamadaAbierto(true);
  };

  const abrirEditarLlamada = (llamada: LlamadaTaller) => {
    setLlamadaEnEdicion(llamada);
    setModalLlamadaAbierto(true);
  };

  const manejarAgregarLlamada = async (nueva: LlamadaTaller) => {
    await agregarLlamada(nueva);
    notificar('exito', 'Llamada registrada', `${nueva.cliente} · ${nueva.id}`);
  };

  const manejarActualizarLlamada = async (actualizada: LlamadaTaller) => {
    await editarLlamada(actualizada.id, actualizada);
    notificar('exito', 'Llamada actualizada', `${actualizada.cliente} · ${actualizada.id}`);
  };

  const manejarEliminarLlamada = async (id: string) => {
    try {
      await eliminarLlamada(id);
      notificar('exito', 'Llamada eliminada', id);
    } catch (err) {
      notificar('error', 'No se pudo eliminar la llamada', describirError(err));
    }
  };

  const manejarAlternarEstadoLlamada = async (id: string) => {
    const llamada = llamadas.find((item) => item.id === id);
    if (
      llamada?.estado === 'Finalizada' &&
      !window.confirm(`¿Reabrir la llamada ${id}? Volverá a "En proceso" y saldrá de Finalizadas.`)
    ) {
      return;
    }
    try {
      await alternarEstadoLlamada(id);
      notificar('info', 'Estado actualizado', id);
    } catch (err) {
      notificar('error', 'No se pudo cambiar el estado', describirError(err));
    }
  };

  const abrirNuevoPedido = () => {
    setPedidoEnEdicion(null);
    setModalPedidoAbierto(true);
  };

  const abrirEditarPedido = (pedido: PedidoTaller) => {
    setPedidoEnEdicion(pedido);
    setModalPedidoAbierto(true);
  };

  const manejarAgregarPedido = async (nuevo: PedidoTaller) => {
    await agregarPedido(nuevo);
    const resumen =
      nuevo.items.length === 1
        ? nuevo.items[0].articulo
        : `${nuevo.items.length} artículos`;
    notificar('exito', 'Pedido registrado', `${resumen} · ${nuevo.id}`);
  };

  const manejarActualizarPedido = async (actualizado: PedidoTaller) => {
    await editarPedido(actualizado.id, {
      cliente: actualizado.cliente,
      telefono: actualizado.telefono,
      items: actualizado.items.map(
        ({ categoria, articulo, cantidad, estado }) => ({
          categoria,
          articulo,
          cantidad,
          estado,
        })
      ),
      editadoPor: actualizado.ultimaEdicion?.tecnico,
    });
    notificar('exito', 'Pedido actualizado', `${actualizado.cliente} · ${actualizado.id}`);
  };

  const manejarEliminarPedido = async (id: string) => {
    try {
      await eliminarPedido(id);
      notificar('exito', 'Pedido eliminado', id);
    } catch (err) {
      notificar('error', 'No se pudo eliminar el pedido', describirError(err));
    }
  };

  const manejarAlternarEstadoItem = async (pedidoId: string, itemId: number) => {
    const pedido = pedidos.find((item) => item.id === pedidoId);
    const articulo = pedido?.items.find((item) => item.id === itemId);

    const ETIQUETA_ESTADO_PEDIDO: Record<string, string> = {
      Pendiente: 'Artículo marcado como pendiente',
      Pedido: 'Artículo pedido al proveedor',
      Recibido: 'Artículo recibido en tienda',
      Entregado: 'Artículo entregado al cliente',
    };

    try {
      await alternarEstadoItem(pedidoId, itemId);
      const nuevoEstado = articulo
        ? siguienteEstadoPedido(articulo.estado)
        : null;
      notificar(
        'info',
        (nuevoEstado && ETIQUETA_ESTADO_PEDIDO[nuevoEstado]) ||
          'Estado del artículo actualizado',
        articulo?.articulo ?? pedidoId
      );
    } catch (err) {
      notificar(
        'error',
        'No se pudo cambiar el estado del artículo',
        describirError(err)
      );
    }
  };

  const manejarRecargarDatos = async () => {
    try {
      await Promise.all([cargarEntradas(), cargarLlamadas(), cargarPedidos()]);
      notificar('exito', 'Datos recargados', 'Registros sincronizados con el servidor');
    } catch (err) {
      notificar('error', 'No se pudieron recargar los datos', describirError(err));
    }
  };

  const manejarExportarWord = async () => {
    try {
      if (esVistaPedidos) {
        await exportarWord(pedidosFiltrados, 'Pedidos', 'pedidos-taller');
      } else if (esVistaLlamadas) {
        await exportarWord(llamadasFiltradas, 'Llamadas', 'llamadas-taller');
      } else {
        await exportarWord(entradasFiltradas, 'Entradas de Taller', 'entradas-taller');
      }
      notificar('info', 'Documento Word generado', 'Revisa tus descargas');
    } catch (err) {
      notificar('error', 'No se pudo exportar a Word', describirError(err));
    }
  };

  const manejarExportarPDF = async () => {
    try {
      if (esVistaPedidos) {
        await exportarPDF(pedidosFiltrados, 'Pedidos', 'pedidos-taller');
      } else if (esVistaLlamadas) {
        await exportarPDF(llamadasFiltradas, 'Llamadas', 'llamadas-taller');
      } else {
        await exportarPDF(entradasFiltradas, 'Entradas de Taller', 'entradas-taller');
      }
      notificar('info', 'Documento PDF generado', 'Revisa tus descargas');
    } catch (err) {
      notificar('error', 'No se pudo exportar a PDF', describirError(err));
    }
  };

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
          backgroundImage: "url('/Milleium.webp')",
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
            totalFiltrados={totalFiltrados}
            tema={tema}
            onCambiarTema={setTema}
            onExportarWord={manejarExportarWord}
            onExportarPDF={manejarExportarPDF}
            onRecargarDatos={manejarRecargarDatos}
            onAbrirNuevaLlamada={abrirNuevaLlamada}
            onAbrirNuevaEntrada={abrirNuevaEntrada}
            onAbrirNuevoPedido={abrirNuevoPedido}
          />

          {(errorEntradas || errorLlamadas || errorPedidos) && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 backdrop-blur dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorEntradas ?? errorLlamadas ?? errorPedidos}</span>
            </div>
          )}

          {cargandoVista && totalVista > 0 && (
            <div
              aria-live="polite"
              className="glass-soft mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-ink-muted"
            >
              <span className="h-2 w-2 animate-pulse-dot rounded-full bg-sky-500 dark:bg-sky-400" />
              Actualizando datos con el servidor...
            </div>
          )}

          {/* Navegación segmentada */}
          <nav
            aria-label="Vistas del panel"
            className="glass-soft mb-5 grid w-full grid-cols-4 gap-1.5 rounded-2xl p-1.5 sm:mb-6 sm:inline-flex sm:w-fit"
          >
            <button
              type="button"
              onClick={() => setVistaActiva('taller')}
              aria-current={esVistaTaller ? 'page' : undefined}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-all duration-200 sm:gap-2 sm:px-4 sm:text-sm ${
                esVistaTaller
                  ? 'btn-primary text-white'
                  : 'text-ink-muted hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]'
              }`}
            >
              <Laptop className="h-4 w-4 shrink-0" />
              <span className="min-w-0 truncate">
                <span className="sm:hidden">Taller</span>
                <span className="hidden sm:inline">Entradas de Taller</span>
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  esVistaTaller
                    ? 'bg-white/20'
                    : 'bg-[var(--surface-inset)] text-ink-muted'
                }`}
              >
                {entradas.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setVistaActiva('llamadas')}
              aria-current={esVistaLlamadas ? 'page' : undefined}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-all duration-200 sm:gap-2 sm:px-4 sm:text-sm ${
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

            <button
              type="button"
              onClick={() => setVistaActiva('pedidos')}
              aria-current={esVistaPedidos ? 'page' : undefined}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-all duration-200 sm:gap-2 sm:px-4 sm:text-sm ${
                esVistaPedidos
                  ? 'btn-success text-white'
                  : 'text-ink-muted hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]'
              }`}
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              <span className="min-w-0 truncate">
                <span className="sm:hidden">Pedidos</span>
                <span className="hidden sm:inline">Pedidos de Material</span>
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  esVistaPedidos ? 'bg-white/20' : 'bg-[var(--surface-inset)] text-ink-muted'
                }`}
              >
                {pedidos.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setVistaActiva('asistente')}
              aria-current={esVistaAsistente ? 'page' : undefined}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-all duration-200 sm:gap-2 sm:px-4 sm:text-sm ${
                esVistaAsistente
                  ? 'btn-primary text-white'
                  : 'text-ink-muted hover:bg-[var(--surface-soft)] hover:text-[var(--ink)]'
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className="min-w-0 truncate">
                <span className="sm:hidden">Asistente</span>
                <span className="hidden sm:inline">Asistente IA</span>
              </span>
            </button>
          </nav>

          {esVistaAsistente ? null : esVistaPedidos ? (
            <TarjetasMetricasPedidos pedidos={pedidos} cargando={mostrandoEsqueletos} />
          ) : (
            <TarjetasMetricas entradas={elementosMetricas} cargando={mostrandoEsqueletos} />
          )}

          <div className="glass rounded-3xl p-3.5 sm:p-6">
            {esVistaAsistente ? (
              <AsistenteDiagnostico entradas={entradas} />
            ) : esVistaPedidos ? (
              <>
                <BarraFiltrosPedidos
                  totalFiltrados={totalFiltradosPedidos}
                  terminoBusqueda={terminoBusquedaPedidos}
                  onBusquedaChange={setTerminoBusquedaPedidos}
                  filtroEstado={filtroEstado}
                  onFiltroEstadoChange={setFiltroEstado}
                  filtroCategoria={filtroCategoria}
                  onFiltroCategoriaChange={setFiltroCategoria}
                />

                <ListadoPedidos
                  pedidosFiltrados={pedidosFiltrados}
                  terminoBusqueda={terminoBusquedaPedidos}
                  hayFiltrosActivos={hayFiltrosActivosPedidos}
                  onLimpiarFiltros={limpiarFiltrosPedidos}
                  cargando={mostrandoEsqueletos}
                  onAlternarEstadoItem={manejarAlternarEstadoItem}
                  onEditar={abrirEditarPedido}
                  onEliminar={manejarEliminarPedido}
                />
              </>
            ) : (
              <>
                <BarraFiltros
                  totalFiltrados={totalFiltradosVista}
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
                  cargando={mostrandoEsqueletos}
                  onAlternarEstadoEntrada={manejarAlternarEstadoEntrada}
                  onEditarEntrada={abrirEditarEntrada}
                  onEliminarEntrada={manejarEliminarEntrada}
                  onAlternarEstadoLlamada={manejarAlternarEstadoLlamada}
                  onEditarLlamada={abrirEditarLlamada}
                  onEliminarLlamada={manejarEliminarLlamada}
                />
              </>
            )}
          </div>

          <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-ink-faint">
            <span>
              © {new Date().getFullYear()} Millenium Innova · DNT Soluciones Informáticas
            </span>
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Soporte IT · 24/7
            </span>
          </footer>
        </div>
      </div>

      <Notificaciones notificaciones={notificaciones} onCerrar={cerrarNotificacion} />

      <ModalNuevaEntrada
        isOpen={modalEntradaAbierto}
        onClose={() => {
          setModalEntradaAbierto(false);
          setEntradaEnEdicion(null);
          setFinalizandoEntrada(false);
        }}
        onAddEntrada={manejarAgregarEntrada}
        onUpdateEntrada={manejarActualizarEntrada}
        entradaAEditar={entradaEnEdicion}
        modoFinalizar={finalizandoEntrada}
      />

      <ModalNuevaLlamada
        isOpen={modalLlamadaAbierto}
        onClose={() => {
          setModalLlamadaAbierto(false);
          setLlamadaEnEdicion(null);
        }}
        onAddLlamada={manejarAgregarLlamada}
        onUpdateLlamada={manejarActualizarLlamada}
        llamadaAEditar={llamadaEnEdicion}
      />

      <ModalNuevoPedido
        isOpen={modalPedidoAbierto}
        onClose={() => {
          setModalPedidoAbierto(false);
          setPedidoEnEdicion(null);
        }}
        onAddPedido={manejarAgregarPedido}
        onUpdatePedido={manejarActualizarPedido}
        pedidoAEditar={pedidoEnEdicion}
      />
    </div>
  );
}

export default App;
