from datetime import datetime
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import LlamadaTallerDB
from ..schemas import LlamadaCreate, LlamadaOut, LlamadaUpdate, RegistroEdicionOut

router = APIRouter(prefix="/llamadas", tags=["Llamadas"])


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
        "ultima_edicion": ultima_edicion,
    }


@router.get("", response_model=list[LlamadaOut])
def listar_llamadas(db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    registros = db.query(LlamadaTallerDB).all()
    return [_serializar_llamada(r) for r in registros]


@router.post("", response_model=LlamadaOut, status_code=status.HTTP_201_CREATED)
def crear_llamada(payload: LlamadaCreate, db: Session = Depends(get_db)) -> dict[str, Any]:
    nueva = LlamadaTallerDB(
        id=payload.id,
        cliente=payload.cliente,
        telefono=payload.telefono,
        empresa=payload.empresa,
        motivo=payload.motivo,
        prioridad=payload.prioridad,
        tecnico_asignado=payload.tecnico_asignado,
        estado=payload.estado,
        fecha=payload.fecha,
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

    for campo, valor in datos.items():
        setattr(registro, campo, valor)

    registro.editado_por = editado_por
    registro.editado_en = datetime.now().strftime("%d/%m/%Y %H:%M:%S")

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