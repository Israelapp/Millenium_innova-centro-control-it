import type {
  CategoriaPedido,
  EntradaTaller,
  EstadoPedido,
  PedidoItem,
  PedidoTaller,
} from "../type/control-it";

function resolverApiBaseUrl(): string {
  const configurada = import.meta.env.VITE_API_URL?.trim()?.replace(/\/+$/, "");
  const esDev = import.meta.env.DEV;

  if (typeof window !== "undefined") {
    const { protocol, origin } = window.location;
    if (protocol === "http:" || protocol === "https:") {
      // En desarrollo (Vite) la API corre en otro puerto.
      if (esDev) return configurada || "http://127.0.0.1:8000/api";
      // En producción servida por el backend / app de escritorio: mismo origen.
      // Respeta una URL explícita no-local (despliegue remoto).
      if (configurada && !/^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/i.test(configurada)) {
        return configurada;
      }
      return `${origin}/api`;
    }
  }

  return configurada || "http://127.0.0.1:8000/api";
}

const API_BASE_URL = resolverApiBaseUrl();

export interface RegistroEdicion {
  tecnico: string;
  fecha: string;
}

export interface LlamadaTaller {
  id: string;
  cliente: string;
  telefono: string;
  empresa: string;
  motivo: string;
  prioridad: string;
  tecnicoAsignado?: string | null;
  estado: string;
  fecha: string;
  ultimaEdicion?: RegistroEdicion | null;
}

export type { EntradaTaller };

export interface EntradaTallerUpdatePayload {
  para?: string;
  fechaAlta?: string;
  cliente?: string;
  telefono?: string | null;
  prioridad?: string;
  dispositivo?: string;
  diagnostico?: string | null;
  mantenimiento?: string | null;
  tecnicoAsignado?: string | null;
  estado?: string;
  editadoPor?: string | null;
}

export interface LlamadaTallerUpdatePayload {
  cliente?: string;
  telefono?: string;
  empresa?: string;
  motivo?: string;
  prioridad?: string;
  tecnicoAsignado?: string | null;
  estado?: string;
  fecha?: string;
  editadoPor?: string | null;
}

export interface PedidoItemPayload {
  categoria: string;
  articulo: string;
  cantidad: number;
  estado: string;
}

export interface PedidoTallerUpdatePayload {
  cliente?: string;
  telefono?: string;
  fecha?: string;
  items?: PedidoItemPayload[];
  editadoPor?: string | null;
}

export interface PedidoItemUpdatePayload {
  categoria?: string;
  articulo?: string;
  cantidad?: number;
  estado?: string;
  editadoPor?: string | null;
}

interface ApiRegistroEdicion {
  tecnico: string;
  fecha: string;
}

interface ApiEntradaTaller {
  id: string;
  para: string;
  fecha_alta: string;
  cliente: string;
  telefono?: string | null;
  prioridad: string;
  dispositivo: string;
  diagnostico?: string | null;
  mantenimiento?: string | null;
  tecnico_asignado?: string | null;
  estado: string;
  ultima_edicion?: ApiRegistroEdicion | null;
  fecha_finalizacion?: string | null;
}

interface ApiLlamadaTaller {
  id: string;
  cliente: string;
  telefono: string;
  empresa: string;
  motivo: string;
  prioridad: string;
  tecnico_asignado?: string | null;
  estado: string;
  fecha: string;
  ultima_edicion?: ApiRegistroEdicion | null;
}

interface ApiPedidoItem {
  id: number;
  categoria: string;
  articulo: string;
  cantidad: number;
  estado: string;
}

interface ApiPedidoTaller {
  id: string;
  cliente: string;
  telefono: string;
  fecha: string;
  items: ApiPedidoItem[];
  ultima_edicion?: ApiRegistroEdicion | null;
}

interface ApiPedidoTallerCreate {
  id: string;
  cliente: string;
  telefono: string;
  fecha: string;
  items: PedidoItemPayload[];
}

function mapEntradaFromApi(item: ApiEntradaTaller): EntradaTaller {
  return {
    id: item.id,
    para: item.para,
    fechaAlta: item.fecha_alta,
    cliente: item.cliente,
    telefono: item.telefono ?? "",
    prioridad: item.prioridad,
    dispositivo: item.dispositivo,
    diagnostico: item.diagnostico ?? "",
    mantenimiento: item.mantenimiento ?? "",
    tecnicoAsignado: item.tecnico_asignado ?? "",
    estado: item.estado,
    fechaFinalizacion: item.fecha_finalizacion ?? null,
    ultimaEdicion: item.ultima_edicion
      ? {
          tecnico: item.ultima_edicion.tecnico,
          fecha: item.ultima_edicion.fecha,
        }
      : undefined,
  } as EntradaTaller;
}

function mapEntradaToApiCreate(item: EntradaTaller): ApiEntradaTaller {
  return {
    id: item.id,
    para: item.para,
    fecha_alta: item.fechaAlta,
    cliente: item.cliente,
    telefono: item.telefono?.trim() || null,
    prioridad: item.prioridad,
    dispositivo: item.dispositivo,
    diagnostico: item.diagnostico ?? "",
    mantenimiento: item.mantenimiento ?? "",
    tecnico_asignado: item.tecnicoAsignado ?? "",
    estado: item.estado,
  };
}

function mapEntradaToApiUpdate(
  cambios: EntradaTallerUpdatePayload
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (cambios.para !== undefined) body.para = cambios.para;
  if (cambios.fechaAlta !== undefined) body.fecha_alta = cambios.fechaAlta;
  if (cambios.cliente !== undefined) body.cliente = cambios.cliente;
  if (cambios.telefono !== undefined) body.telefono = cambios.telefono;
  if (cambios.prioridad !== undefined) body.prioridad = cambios.prioridad;
  if (cambios.dispositivo !== undefined) body.dispositivo = cambios.dispositivo;
  if (cambios.diagnostico !== undefined) body.diagnostico = cambios.diagnostico;
  if (cambios.mantenimiento !== undefined) body.mantenimiento = cambios.mantenimiento;
  if (cambios.tecnicoAsignado !== undefined)
    body.tecnico_asignado = cambios.tecnicoAsignado;
  if (cambios.estado !== undefined) body.estado = cambios.estado;
  if (cambios.editadoPor !== undefined) body.editado_por = cambios.editadoPor;
  return body;
}

function mapLlamadaFromApi(item: ApiLlamadaTaller): LlamadaTaller {
  return {
    id: item.id,
    cliente: item.cliente,
    telefono: item.telefono,
    empresa: item.empresa,
    motivo: item.motivo,
    prioridad: item.prioridad,
    tecnicoAsignado: item.tecnico_asignado ?? "",
    estado: item.estado,
    fecha: item.fecha,
    ultimaEdicion: item.ultima_edicion
      ? {
          tecnico: item.ultima_edicion.tecnico,
          fecha: item.ultima_edicion.fecha,
        }
      : undefined,
  };
}

function mapLlamadaToApiCreate(item: LlamadaTaller): ApiLlamadaTaller {
  return {
    id: item.id,
    cliente: item.cliente,
    telefono: item.telefono,
    empresa: item.empresa,
    motivo: item.motivo,
    prioridad: item.prioridad,
    tecnico_asignado: item.tecnicoAsignado ?? "",
    estado: item.estado,
    fecha: item.fecha,
  };
}

function mapLlamadaToApiUpdate(
  cambios: LlamadaTallerUpdatePayload
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (cambios.cliente !== undefined) body.cliente = cambios.cliente;
  if (cambios.telefono !== undefined) body.telefono = cambios.telefono;
  if (cambios.empresa !== undefined) body.empresa = cambios.empresa;
  if (cambios.motivo !== undefined) body.motivo = cambios.motivo;
  if (cambios.prioridad !== undefined) body.prioridad = cambios.prioridad;
  if (cambios.tecnicoAsignado !== undefined)
    body.tecnico_asignado = cambios.tecnicoAsignado;
  if (cambios.estado !== undefined) body.estado = cambios.estado;
  if (cambios.fecha !== undefined) body.fecha = cambios.fecha;
  if (cambios.editadoPor !== undefined) body.editado_por = cambios.editadoPor;
  return body;
}

function mapPedidoItemFromApi(item: ApiPedidoItem): PedidoItem {
  return {
    id: item.id,
    categoria: item.categoria as CategoriaPedido,
    articulo: item.articulo,
    cantidad: item.cantidad,
    estado: item.estado as EstadoPedido,
  };
}

function mapPedidoFromApi(item: ApiPedidoTaller): PedidoTaller {
  return {
    id: item.id,
    cliente: item.cliente,
    telefono: item.telefono,
    fecha: item.fecha,
    items: (item.items ?? []).map(mapPedidoItemFromApi),
    ultimaEdicion: item.ultima_edicion
      ? {
          tecnico: item.ultima_edicion.tecnico,
          fecha: item.ultima_edicion.fecha,
        }
      : undefined,
  };
}

function mapPedidoToApiCreate(item: PedidoTaller): ApiPedidoTallerCreate {
  return {
    id: item.id,
    cliente: item.cliente,
    telefono: item.telefono,
    fecha: item.fecha,
    items: item.items.map(({ categoria, articulo, cantidad, estado }) => ({
      categoria,
      articulo,
      cantidad,
      estado,
    })),
  };
}

function mapPedidoToApiUpdate(
  cambios: PedidoTallerUpdatePayload
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (cambios.cliente !== undefined) body.cliente = cambios.cliente;
  if (cambios.telefono !== undefined) body.telefono = cambios.telefono;
  if (cambios.fecha !== undefined) body.fecha = cambios.fecha;
  if (cambios.items !== undefined) body.items = cambios.items;
  if (cambios.editadoPor !== undefined) body.editado_por = cambios.editadoPor;
  return body;
}

function mapPedidoItemToApiUpdate(
  cambios: PedidoItemUpdatePayload
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (cambios.categoria !== undefined) body.categoria = cambios.categoria;
  if (cambios.articulo !== undefined) body.articulo = cambios.articulo;
  if (cambios.cantidad !== undefined) body.cantidad = cambios.cantidad;
  if (cambios.estado !== undefined) body.estado = cambios.estado;
  if (cambios.editadoPor !== undefined) body.editado_por = cambios.editadoPor;
  return body;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let detail = `Error HTTP ${response.status}`;
    try {
      const errorBody = await response.json();
      if (typeof errorBody?.detail === "string") {
        detail = errorBody.detail;
      }
    } catch {
      // Mantiene el código HTTP si no hay cuerpo JSON
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const entradasApi = {
  listar: async (): Promise<EntradaTaller[]> => {
    const data = await requestJson<ApiEntradaTaller[]>("/entradas");
    return data.map(mapEntradaFromApi);
  },
  crear: async (payload: EntradaTaller): Promise<EntradaTaller> => {
    const data = await requestJson<ApiEntradaTaller>("/entradas", {
      method: "POST",
      body: JSON.stringify(mapEntradaToApiCreate(payload)),
    });
    return mapEntradaFromApi(data);
  },
  actualizar: async (
    id: string,
    payload: EntradaTallerUpdatePayload
  ): Promise<EntradaTaller> => {
    const data = await requestJson<ApiEntradaTaller>(
      `/entradas/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(mapEntradaToApiUpdate(payload)),
      }
    );
    return mapEntradaFromApi(data);
  },
  eliminar: (id: string): Promise<void> =>
    requestJson<void>(`/entradas/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

export const llamadasApi = {
  listar: async (): Promise<LlamadaTaller[]> => {
    const data = await requestJson<ApiLlamadaTaller[]>("/llamadas");
    return data.map(mapLlamadaFromApi);
  },
  crear: async (payload: LlamadaTaller): Promise<LlamadaTaller> => {
    const data = await requestJson<ApiLlamadaTaller>("/llamadas", {
      method: "POST",
      body: JSON.stringify(mapLlamadaToApiCreate(payload)),
    });
    return mapLlamadaFromApi(data);
  },
  actualizar: async (
    id: string,
    payload: LlamadaTallerUpdatePayload
  ): Promise<LlamadaTaller> => {
    const data = await requestJson<ApiLlamadaTaller>(
      `/llamadas/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(mapLlamadaToApiUpdate(payload)),
      }
    );
    return mapLlamadaFromApi(data);
  },
  eliminar: (id: string): Promise<void> =>
    requestJson<void>(`/llamadas/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

export const pedidosApi = {
  listar: async (): Promise<PedidoTaller[]> => {
    const data = await requestJson<ApiPedidoTaller[]>("/pedidos");
    return data.map(mapPedidoFromApi);
  },
  crear: async (payload: PedidoTaller): Promise<PedidoTaller> => {
    const data = await requestJson<ApiPedidoTaller>("/pedidos", {
      method: "POST",
      body: JSON.stringify(mapPedidoToApiCreate(payload)),
    });
    return mapPedidoFromApi(data);
  },
  actualizar: async (
    id: string,
    payload: PedidoTallerUpdatePayload
  ): Promise<PedidoTaller> => {
    const data = await requestJson<ApiPedidoTaller>(
      `/pedidos/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(mapPedidoToApiUpdate(payload)),
      }
    );
    return mapPedidoFromApi(data);
  },
  actualizarItem: async (
    pedidoId: string,
    itemId: number,
    payload: PedidoItemUpdatePayload
  ): Promise<PedidoTaller> => {
    const data = await requestJson<ApiPedidoTaller>(
      `/pedidos/${encodeURIComponent(pedidoId)}/items/${itemId}`,
      {
        method: "PATCH",
        body: JSON.stringify(mapPedidoItemToApiUpdate(payload)),
      }
    );
    return mapPedidoFromApi(data);
  },
  eliminar: (id: string): Promise<void> =>
    requestJson<void>(`/pedidos/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};