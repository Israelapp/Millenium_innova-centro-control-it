import React, { useState } from 'react';
import { Loader2, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import type {
  CategoriaPedido,
  EstadoPedido,
  PedidoItem,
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

interface ItemBorrador {
  id: number;
  clave: string;
  categoria: CategoriaPedido;
  articulo: string;
  cantidad: number;
  estado: EstadoPedido;
}

const CATEGORIAS: CategoriaPedido[] = [
  'Cristal',
  'Funda',
  'Cable',
  'Herramienta',
  'Otro',
];

let contadorBorrador = 0;

function nuevaClave(): string {
  contadorBorrador += 1;
  return `item-borrador-${contadorBorrador}`;
}

function crearBorrador(item?: PedidoItem): ItemBorrador {
  return {
    id: item?.id ?? 0,
    clave: nuevaClave(),
    categoria: item?.categoria ?? 'Cristal',
    articulo: item?.articulo ?? '',
    cantidad: item?.cantidad ?? 1,
    estado: item?.estado ?? 'Pendiente',
  };
}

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
  const [items, setItems] = useState<ItemBorrador[]>(() => {
    if (pedidoAEditar?.items.length) {
      return pedidoAEditar.items.map((item) => crearBorrador(item));
    }
    return [crearBorrador()];
  });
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

  const actualizarItem = (
    clave: string,
    cambios: Partial<Omit<ItemBorrador, 'clave'>>
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.clave === clave ? { ...item, ...cambios } : item
      )
    );
  };

  const agregarItem = () => {
    setItems((prev) => [...prev, crearBorrador()]);
  };

  const quitarItem = (clave: string) => {
    setItems((prev) =>
      prev.length <= 1 ? prev : prev.filter((item) => item.clave !== clave)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;

    if (!cliente.trim()) {
      setErrorEnvio('Indica el nombre del cliente.');
      return;
    }

    if (items.some((item) => !item.articulo.trim())) {
      setErrorEnvio(
        'Completa el nombre de todos los artículos o elimina las filas vacías.'
      );
      return;
    }

    setEnviando(true);
    setErrorEnvio(null);

    const telefonoFinal = telefono.trim() || 'Sin teléfono';
    const responsable = editadoPor.trim() || TECNICOS_TALLER[0] || 'Soporte IT';
    const itemsFinales: PedidoItem[] = items.map((item) => ({
      id: item.id,
      categoria: item.categoria,
      articulo: item.articulo.trim(),
      cantidad: Math.max(1, Math.floor(item.cantidad) || 1),
      estado: item.estado,
    }));

    try {
      if (pedidoAEditar) {
        await onUpdatePedido({
          ...pedidoAEditar,
          cliente: cliente.trim(),
          telefono: telefonoFinal,
          items: itemsFinales,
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
          fecha: new Date().toLocaleDateString(),
          items: itemsFinales,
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
        className="glass animate-fade-up max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl p-5 pb-safe shadow-2xl sm:rounded-3xl sm:p-6 sm:pb-6"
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

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  Artículos del pedido
                </p>
                <p className="text-xs text-ink-faint">
                  Todos irán bajo el mismo número de pedido.
                </p>
              </div>
              <span className="chip font-mono text-[11px]">{items.length}</span>
            </div>

            {items.map((item, indice) => (
              <div
                key={item.clave}
                className="panel-inset space-y-2.5 rounded-xl p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink-muted">
                    Artículo {indice + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => quitarItem(item.clave)}
                    disabled={items.length <= 1}
                    title={
                      items.length <= 1
                        ? 'El pedido debe tener al menos un artículo'
                        : 'Quitar artículo'
                    }
                    aria-label={`Quitar artículo ${indice + 1}`}
                    className="icon-btn p-1.5 text-rose-600 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-40 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_6.5rem]">
                  <select
                    value={item.categoria}
                    onChange={(e) =>
                      actualizarItem(item.clave, {
                        categoria: e.target.value as CategoriaPedido,
                      })
                    }
                    aria-label={`Categoría del artículo ${indice + 1}`}
                    className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm"
                  >
                    {CATEGORIAS.map((opcion) => (
                      <option key={opcion} value={opcion}>
                        {opcion}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={item.cantidad}
                    onChange={(e) =>
                      actualizarItem(item.clave, {
                        cantidad: Number(e.target.value),
                      })
                    }
                    aria-label={`Cantidad del artículo ${indice + 1}`}
                    required
                    className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>

                <input
                  type="text"
                  value={item.articulo}
                  onChange={(e) =>
                    actualizarItem(item.clave, { articulo: e.target.value })
                  }
                  placeholder="Ej. Cristal iPhone 13 / Funda Samsung A54"
                  aria-label={`Nombre del artículo ${indice + 1}`}
                  required
                  className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
                />

                <select
                  value={item.estado}
                  onChange={(e) =>
                    actualizarItem(item.clave, {
                      estado: e.target.value as EstadoPedido,
                    })
                  }
                  aria-label={`Estado del artículo ${indice + 1}`}
                  className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm"
                >
                  {CICLO_ESTADOS_PEDIDO.map((opcion) => (
                    <option key={opcion} value={opcion}>
                      {opcion}
                    </option>
                  ))}
                </select>
              </div>
            ))}

            <button
              type="button"
              onClick={agregarItem}
              className="action-btn w-full justify-center px-4 py-2.5 text-sm"
            >
              <Plus className="h-4 w-4" />
              Añadir otro artículo
            </button>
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
