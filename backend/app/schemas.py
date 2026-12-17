from pydantic import BaseModel, ConfigDict, Field


class RegistroEdicionOut(BaseModel):
    tecnico: str
    fecha: str


class EntradaBase(BaseModel):
    para: str = "MILLENIUM"
    fecha_alta: str
    cliente: str
    telefono: str | None = None
    prioridad: str = "Media"
    dispositivo: str
    diagnostico: str | None = None
    mantenimiento: str | None = None
    tecnico_asignado: str | None = None
    estado: str = "Sin iniciar"
    fecha_finalizacion: str | None = None


class EntradaCreate(EntradaBase):
    id: str


class EntradaUpdate(BaseModel):
    para: str | None = None
    fecha_alta: str | None = None
    cliente: str | None = None
    telefono: str | None = None
    prioridad: str | None = None
    dispositivo: str | None = None
    diagnostico: str | None = None
    mantenimiento: str | None = None
    tecnico_asignado: str | None = None
    estado: str | None = None
    editado_por: str | None = None


class EntradaOut(EntradaBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    ultima_edicion: RegistroEdicionOut | None = None


class LlamadaBase(BaseModel):
    cliente: str
    telefono: str
    empresa: str
    motivo: str
    prioridad: str = "Media"
    tecnico_asignado: str | None = None
    estado: str = "Pendiente"
    fecha: str
    fecha_finalizacion: str | None = None


class LlamadaCreate(LlamadaBase):
    id: str


class LlamadaUpdate(BaseModel):
    cliente: str | None = None
    telefono: str | None = None
    empresa: str | None = None
    motivo: str | None = None
    prioridad: str | None = None
    tecnico_asignado: str | None = None
    estado: str | None = None
    fecha: str | None = None
    editado_por: str | None = None


class LlamadaOut(LlamadaBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    ultima_edicion: RegistroEdicionOut | None = None


class PedidoItemBase(BaseModel):
    categoria: str = "Otro"
    articulo: str
    cantidad: int = 1
    estado: str = "Pendiente"


class PedidoItemOut(PedidoItemBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


class PedidoBase(BaseModel):
    cliente: str
    telefono: str = "Sin teléfono"
    fecha: str
    items: list[PedidoItemBase] = Field(default_factory=list)


class PedidoCreate(PedidoBase):
    id: str


class PedidoUpdate(BaseModel):
    cliente: str | None = None
    telefono: str | None = None
    fecha: str | None = None
    items: list[PedidoItemBase] | None = None
    editado_por: str | None = None


class PedidoItemUpdate(BaseModel):
    categoria: str | None = None
    articulo: str | None = None
    cantidad: int | None = None
    estado: str | None = None
    editado_por: str | None = None


class PedidoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    cliente: str
    telefono: str
    fecha: str
    items: list[PedidoItemOut]
    ultima_edicion: RegistroEdicionOut | None = None