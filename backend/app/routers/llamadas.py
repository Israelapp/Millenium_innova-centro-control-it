from datetime import datetime
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..estados import FINALIZADA, PENDIENTE, normalizar_estado
from ..models import LlamadaTallerDB
from ..schemas import LlamadaCreate, LlamadaOut, LlamadaUpdate, RegistroEdicionOut

router = APIRouter(prefix="/llamadas", tags=["Llamadas"])


def _ahora() -> str:
    return datetime.now().strftime("%d/%m/%Y %H:%M:%S")


def _estado_valido(valor: str) -> str:
    oficial = normalizar_estado(valor)
    if oficial is None:
        raise HTTPException(
            status_code=422,
            detail=f"Estado no válido: {valor!r}. Usa Sin iniciar, En proceso o Finalizada.",
        )
    return oficial


def _serializar_llamada(row: LlamadaTallerDB) -> dict[str, Any]:
    ultima_edicion = None
    if getattr(row, "editado_por", None) and getattr(row, "editado_en", None):
        ultima_edicion = RegistroEdicionOut(
            tecnico=row.editado_por,
            fecha=row.editado_en,
        )

    return {
        "id": row.id,
        "cliente": row.cliente,
        "telefono": row.telefono,
        "empresa": row.empresa,
        "motivo": row.motivo,
        "prioridad": row.prioridad,
        "tecnico_asignado": row.tecnico_asignado,
        "estado": row.estado,
        "fecha": row.fecha,
        "fecha_finalizacion": row.fecha_finalizacion,
        "ultima_edicion": ultima_edicion,
    }


@router.get("", response_model=list[LlamadaOut])
def listar_llamadas(db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    registros = db.query(LlamadaTallerDB).all()
    return [_serializar_llamada(r) for r in registros]


@router.post("", response_model=LlamadaOut, status_code=status.HTTP_201_CREATED)
def crear_llamada(payload: LlamadaCreate, db: Session = Depends(get_db)) -> dict[str, Any]:
    if db.get(LlamadaTallerDB, payload.id) is not None:
        raise HTTPException(status_code=409, detail="Ya existe una llamada con ese identificador")
    estado = _estado_valido(payload.estado or PENDIENTE)
    nueva = LlamadaTallerDB(
        id=payload.id,
        cliente=payload.cliente,
        telefono=payload.telefono,
        empresa=payload.empresa,
        motivo=payload.motivo,
        prioridad=payload.prioridad,
        tecnico_asignado=payload.tecnico_asignado,
        estado=estado,
        fecha=payload.fecha,
        fecha_finalizacion=_ahora() if estado == FINALIZADA else None,
    )
    db.add(nueva)
    db.commit()
    db.refresh(nueva)
    return _serializar_llamada(nueva)


@router.patch("/{llamada_id:path}", response_model=LlamadaOut)
def actualizar_llamada(
    llamada_id: str,
    payload: LlamadaUpdate,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    registro = db.query(LlamadaTallerDB).filter(LlamadaTallerDB.id == llamada_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Llamada no encontrada")

    datos = payload.model_dump(exclude_unset=True)
    editado_por = datos.pop("editado_por", None) or registro.tecnico_asignado or "Soporte IT"
    datos.pop("fecha_finalizacion", None)  # la fija el servidor

    estado_anterior = normalizar_estado(registro.estado)
    if datos.get("estado") is not None:
        datos["estado"] = _estado_valido(datos["estado"])
    else:
        datos.pop("estado", None)
    estado_nuevo = datos.get("estado", estado_anterior)

    for campo, valor in datos.items():
        setattr(registro, campo, valor)

    if estado_nuevo == FINALIZADA and estado_anterior != FINALIZADA:
        registro.fecha_finalizacion = _ahora()
    elif estado_nuevo != FINALIZADA:
        registro.fecha_finalizacion = None

    registro.editado_por = editado_por
    registro.editado_en = _ahora()

    db.commit()
    db.refresh(registro)
    return _serializar_llamada(registro)


@router.delete("/{llamada_id:path}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_llamada(llamada_id: str, db: Session = Depends(get_db)) -> None:
    registro = db.query(LlamadaTallerDB).filter(LlamadaTallerDB.id == llamada_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Llamada no encontrada")

    db.delete(registro)
    db.commit()