from pydantic import BaseModel, ConfigDict


class RegistroEdicionOut(BaseModel):
    tecnico: str
    fecha: str


class EntradaBase(BaseModel):
    para: str = "MILLENIUM"
    fecha_alta: str
    cliente: str
    prioridad: str = "Media"
    dispositivo: str
    diagnostico: str | None = None
    mantenimiento: str | None = None
    tecnico_asignado: str | None = None
    estado: str = "En proceso"


class EntradaCreate(EntradaBase):
    id: str


class EntradaUpdate(BaseModel):
    para: str | None = None
    fecha_alta: str | None = None
    cliente: str | None = None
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