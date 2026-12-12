import React, { useState } from 'react';
import { Loader2, ShoppingCart, X } from 'lucide-react';
import type {
  CategoriaPedido,
  EstadoPedido,
  PedidoTaller,
} from '../type/control-it';
import { TECNICOS_TALLER } from '../data/mockData';
import { CICLO_ESTADOS_PEDIDO } from '../hook/usePedidosTaller';
import { useDialogoAccesible } from '../hook/useDialogoAccesible';
import { generarId } from '../utils/generarId';

interface ModalNuevoPedidoProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPedido: (nuevo: PedidoTaller) => void | Promise<unknown>;
  onUpdatePedido: (actualizado: PedidoTaller) => void | Promise<unknown>;
  pedidoAEditar?: PedidoTaller | null;
}

const CATEGORIAS: CategoriaPedido[] = [
  'Cristal',
  'Funda',
  'Cable',
  'Herramienta',
  'Otro',
];

export const ModalNuevoPedido: React.FC<ModalNuevoPedidoProps> = ({
  isOpen,
  onClose,
  onAddPedido,
  onUpdatePedido,
  pedidoAEditar = null,
}) => {
  if (!isOpen) return null;

  return (
    <ContenidoPedido
      key={pedidoAEditar?.id ?? 'nuevo'}
      onClose={onClose}
      onAddPedido={onAddPedido}
      onUpdatePedido={onUpdatePedido}
      pedidoAEditar={pedidoAEditar}
    />
  );
};

type ContenidoPedidoProps = Omit<ModalNuevoPedidoProps, 'isOpen'>;

const ContenidoPedido: React.FC<ContenidoPedidoProps> = ({
  onClose,
  onAddPedido,
  onUpdatePedido,
  pedidoAEditar = null,
}) => {
  const [cliente, setCliente] = useState(() => pedidoAEditar?.cliente ?? '');
  const [telefono, setTelefono] = useState(() => pedidoAEditar?.telefono ?? '');
  const [categoria, setCategoria] = useState<CategoriaPedido>(
    () => pedidoAEditar?.categoria ?? 'Cristal'
  );
  const [articulo, setArticulo] = useState(() => pedidoAEditar?.articulo ?? '');
  const [cantidad, setCantidad] = useState(() => pedidoAEditar?.cantidad ?? 1);
  const [estado, setEstado] = useState<EstadoPedido>(
    () => pedidoAEditar?.estado ?? 'Pendiente'
  );
  const [editadoPor, setEditadoPor] = useState(() => {
    return (
      pedidoAEditar?.ultimaEdicion?.tecnico ??
      TECNICOS_TALLER[0] ??
      ''
    );
  });
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

  const panelRef = useDialogoAccesible(true, onClose);

  const esEdicion = Boolean(pedidoAEditar);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    if (!cliente.trim() || !articulo.trim()) return;

    setEnviando(true);
    setErrorEnvio(null);

    const cantidadFinal = Math.max(1, Math.floor(cantidad) || 1);
    const telefonoFinal = telefono.trim() || 'Sin teléfono';
    const responsable = editadoPor.trim() || TECNICOS_TALLER[0] || 'Soporte IT';

    try {
      if (pedidoAEditar) {
        await onUpdatePedido({
          ...pedidoAEditar,
          cliente: cliente.trim(),
          telefono: telefonoFinal,
          categoria,
          articulo: articulo.trim(),
          cantidad: cantidadFinal,
          estado,
          ultimaEdicion: {
            tecnico: responsable,
            fecha: new Date().toLocaleString(),
          },
        });
      } else {
        await onAddPedido({
          id: generarId('PED'),
          cliente: cliente.trim(),
          telefono: telefonoFinal,
          categoria,
          articulo: articulo.trim(),
          cantidad: cantidadFinal,
          estado,
          fecha: new Date().toLocaleDateString(),
        });
      }

      onClose();
    } catch (err) {
      setErrorEnvio(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar el pedido. Inténtalo de nuevo.'
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-pedido-titulo"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-md sm:items-center sm:p-4 dark:bg-slate-950/80"
    >
      <div
        ref={panelRef}
        className="glass animate-fade-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 pb-safe shadow-2xl sm:rounded-3xl sm:p-6 sm:pb-6"
      >
        <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[var(--border-strong)] sm:hidden" />

        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/30">
              <ShoppingCart className="h-4 w-4" />
            </span>
            <h3 id="modal-pedido-titulo" className="truncate text-base font-bold text-ink sm:text-lg">
              {esEdicion ? `Editar Pedido ${pedidoAEditar?.id}` : 'Registrar Nuevo Pedido'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="icon-btn shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Cliente
              </label>
              <input
                type="text"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                placeholder="Ej. María García"
                required
                className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Teléfono
              </label>
              <input
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Ej. 612 345 678"
                className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_7rem] sm:gap-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Categoría
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as CategoriaPedido)}
                className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm"
              >
                {CATEGORIAS.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Cantidad
              </label>
              <input
                type="number"
                min={1}
                step={1}
                value={cantidad}
                onChange={(e) => setCantidad(Number(e.target.value))}
                required
                className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Artículo / modelo
            </label>
            <input
              type="text"
              value={articulo}
              onChange={(e) => setArticulo(e.target.value)}
              placeholder="Ej. Cristal iPhone 13 / Funda Samsung A54 / Cable USB-C 1 m"
              required
              className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Estado del pedido
              </label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value as EstadoPedido)}
                className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm"
              >
                {CICLO_ESTADOS_PEDIDO.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
            </div>

            {esEdicion && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  Editado por
                </label>
                <select
                  value={editadoPor}
                  onChange={(e) => setEditadoPor(e.target.value)}
                  className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm"
                >
                  {TECNICOS_TALLER.map((nombre) => (
                    <option key={nombre} value={nombre}>
                      {nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {esEdicion && pedidoAEditar?.ultimaEdicion && (
            <p className="panel-inset rounded-xl px-3 py-2 text-xs text-ink-muted">
              Última corrección:{' '}
              <span className="font-medium text-emerald-700 dark:text-emerald-300">
                {pedidoAEditar.ultimaEdicion.tecnico}
              </span>{' '}
              ({pedidoAEditar.ultimaEdicion.fecha})
            </p>
          )}

          {errorEnvio && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-200"
            >
              {errorEnvio}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2 pt-1 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="action-btn w-full justify-center px-4 py-2.5 text-sm sm:w-auto sm:py-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="btn-success inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition sm:w-auto sm:py-2"
            >
              {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
              {enviando
                ? 'Guardando...'
                : esEdicion
                  ? 'Guardar Cambios'
                  : 'Guardar Pedido'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
