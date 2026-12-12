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
  prioridad: Prioridad;
  dispositivo: string;
  diagnostico?: string;
  mantenimiento?: string;
  tecnicoAsignado: string | null;
  estado: EstadoTaller;
}

export interface PedidoTaller {
  id: string;
  cliente: string;
  telefono: string;
  categoria: CategoriaPedido;
  articulo: string;
  cantidad: number;
  estado: EstadoPedido;
  fecha: string;
  ultimaEdicion?: { tecnico: string; fecha: string };
}
