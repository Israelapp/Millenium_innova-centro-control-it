export type EstadoTaller = 'Finalizada' | 'En proceso' | 'Sin iniciar';

export type Prioridad = 'Baja' | 'Media' | 'Alta' | 'Urgente';

export type EstadoPedido = 'Pendiente' | 'Pedido' | 'Recibido' | 'Entregado';

export type CategoriaPedido =
  | 'Cristal'
  | 'Funda'
  | 'Cable'
  | 'Herramienta'
  | 'Otro';

export interface EntradaTaller {
  id: string;
  para: string;
  fechaAlta: string;
  cliente: string;
  telefono?: string;
  prioridad: Prioridad;
  dispositivo: string;
  diagnostico?: string;
  mantenimiento?: string;
  tecnicoAsignado: string | null;
  estado: EstadoTaller;
  /** Fecha y hora en que se finalizó (la fija el servidor). */
  fechaFinalizacion?: string | null;
}

export interface PedidoItem {
  id: number;
  categoria: CategoriaPedido;
  articulo: string;
  cantidad: number;
  estado: EstadoPedido;
}

export interface PedidoTaller {
  id: string;
  cliente: string;
  telefono: string;
  fecha: string;
  items: PedidoItem[];
  ultimaEdicion?: { tecnico: string; fecha: string };
}
