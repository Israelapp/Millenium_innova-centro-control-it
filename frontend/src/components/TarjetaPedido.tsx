import {
  Cable,
  CheckCircle2,
  Clock,
  History,
  Package,
  PackageCheck,
  Pencil,
  Phone,
  Shield,
  Smartphone,
  Trash2,
  Truck,
  User,
  Wrench,
} from 'lucide-react';
import type {
  CategoriaPedido,
  EstadoPedido,
  PedidoTaller,
} from '../type/control-it';
import { BotonConfirmar } from './BotonConfirmar';

interface TarjetaPedidoProps {
  pedido: PedidoTaller;
  onAlternarEstadoItem: (pedidoId: string, itemId: number) => void;
  onEditar: (pedido: PedidoTaller) => void;
  onEliminar: (id: string) => void;
}

const ESTILOS_CATEGORIA: Record<
  CategoriaPedido,
  { icono: typeof Package; borde: string; badge: string }
> = {
  Cristal: {
    icono: Smartphone,
    borde: 'border-l-4 border-l-sky-400 dark:border-l-sky-500',
    badge:
      'bg-sky-500/10 text-sky-700 border border-sky-500/20 dark:text-sky-300 dark:border-sky-400/25',
  },
  Funda: {
    icono: Shield,
    borde: 'border-l-4 border-l-violet-400 dark:border-l-violet-500',
    badge:
      'bg-violet-500/10 text-violet-700 border border-violet-500/20 dark:text-violet-300 dark:border-violet-400/25',
  },
  Cable: {
    icono: Cable,
    borde: 'border-l-4 border-l-amber-400 dark:border-l-amber-500',
    badge:
      'bg-amber-500/10 text-amber-700 border border-amber-500/20 dark:text-amber-300 dark:border-amber-400/25',
  },
  Herramienta: {
    icono: Wrench,
    borde: 'border-l-4 border-l-emerald-400 dark:border-l-emerald-500',
    badge:
      'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 dark:text-emerald-300 dark:border-emerald-400/25',
  },
  Otro: {
    icono: Package,
    borde: 'border-l-4 border-l-slate-400 dark:border-l-slate-500',
    badge:
      'bg-slate-500/10 text-slate-600 border border-slate-500/20 dark:text-slate-300 dark:border-slate-400/25',
  },
};

const ESTILOS_ESTADO: Record<
  EstadoPedido,
  { icono: typeof Clock; badge: string }
> = {
  Pendiente: {
    icono: Clock,
    badge:
      'bg-amber-500/10 text-amber-700 ring-amber-500/25 hover:bg-amber-500/15 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/30 dark:hover:bg-amber-500/25',
  },
  Pedido: {
    icono: Truck,
    badge:
      'bg-sky-500/10 text-sky-700 ring-sky-500/25 hover:bg-sky-500/15 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/30 dark:hover:bg-sky-500/25',
  },
  Recibido: {
    icono: PackageCheck,
    badge:
      'bg-violet-500/10 text-violet-700 ring-violet-500/25 hover:bg-violet-500/15 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-400/30 dark:hover:bg-violet-500/25',
  },
  Entregado: {
    icono: CheckCircle2,
    badge:
      'bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 hover:bg-emerald-500/15 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30 dark:hover:bg-emerald-500/25',
  },
};

export function TarjetaPedido({
  pedido,
  onAlternarEstadoItem,
  onEditar,
  onEliminar,
}: TarjetaPedidoProps) {
  const items = pedido.items ?? [];
  const estiloCategoria =
    ESTILOS_CATEGORIA[items[0]?.categoria ?? 'Otro'] ?? ESTILOS_CATEGORIA.Otro;
  const totalUnidades = items.reduce((total, item) => total + item.cantidad, 0);
  const entregados = items.filter((item) => item.estado === 'Entregado').length;

  return (
    <div
      className={`glass card-hover group relative overflow-hidden rounded-2xl p-3.5 sm:p-5 ${estiloCategoria.borde}`}
    >
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-start sm:gap-4">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20">
              {pedido.id}
            </span>
            <span className="chip text-[11px] font-semibold">
              {items.length} {items.length === 1 ? 'artículo' : 'artículos'}
            </span>
            <span className="chip font-mono text-[11px]">{totalUnidades} uds.</span>
            {items.length > 1 && (
              <span className="chip text-[11px]">
                {entregados}/{items.length} entregados
              </span>
            )}
            <span className="text-xs text-ink-faint">{pedido.fecha}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-muted sm:text-sm">
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-ink-faint" />
              {pedido.cliente}
            </span>
            <span className="flex items-center gap-1.5 text-ink-soft">
              <Phone className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {pedido.telefono}
            </span>
          </div>

          <ul className="space-y-1.5">
            {items.map((item) => {
              const categoria =
                ESTILOS_CATEGORIA[item.categoria] ?? ESTILOS_CATEGORIA.Otro;
              const estado =
                ESTILOS_ESTADO[item.estado] ?? ESTILOS_ESTADO.Pendiente;
              const IconoCategoria = categoria.icono;
              const IconoEstado = estado.icono;

              return (
                <li
                  key={item.id}
                  className="panel-inset flex flex-col gap-2 rounded-xl px-2.5 py-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${categoria.badge}`}
                    >
                      <IconoCategoria className="h-3 w-3" />
                      {item.categoria}
                    </span>
                    <span className="min-w-0 break-words text-[13px] font-medium text-ink sm:text-sm">
                      {item.articulo}
                    </span>
                    <span className="chip font-mono text-[11px]">×{item.cantidad}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAlternarEstadoItem(pedido.id, item.id)}
                    title={`Haz clic para avanzar el estado de ${item.articulo}`}
                    className={`inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset transition sm:w-auto ${estado.badge}`}
                  >
                    <IconoEstado className="h-3.5 w-3.5" />
                    {item.estado}
                  </button>
                </li>
              );
            })}
          </ul>

          {pedido.ultimaEdicion && (
            <p className="flex items-center gap-1.5 pt-0.5 text-[11px] text-sky-700/80 dark:text-sky-300/90">
              <History className="h-3 w-3 shrink-0 text-sky-600 dark:text-sky-400" />
              Editado por {pedido.ultimaEdicion.tecnico} · {pedido.ultimaEdicion.fecha}
            </p>
          )}
        </div>

        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={() => onEditar(pedido)}
            title="Editar pedido"
            aria-label={`Editar ${pedido.id}`}
            className="icon-btn p-3 hover:bg-emerald-500/10 hover:text-emerald-700 sm:p-2 dark:hover:text-emerald-300"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <BotonConfirmar
            onConfirmar={() => onEliminar(pedido.id)}
            textoConfirmar="¿Borrar?"
            title="Eliminar pedido"
            className="icon-btn p-3 hover:bg-rose-500/10 hover:text-rose-600 sm:p-2 dark:hover:text-rose-400"
            claseConfirmar="rounded-xl bg-rose-500 px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-rose-500/25"
          >
            <Trash2 className="h-4 w-4" />
          </BotonConfirmar>
        </div>
      </div>
    </div>
  );
}
