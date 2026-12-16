from datetime import datetime
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import EntradaTallerDB
from ..schemas import EntradaCreate, EntradaOut, EntradaUpdate, RegistroEdicionOut

router = APIRouter(prefix="/entradas", tags=["Entradas de Taller"])


def _serializar_entrada(row: EntradaTallerDB) -> dict[str, Any]:
    ultima_edicion = None
    if getattr(row, "editado_por", None) and getattr(row, "editado_en", None):
        ultima_edicion = RegistroEdicionOut(
            tecnico=row.editado_por,
            fecha=row.editado_en,
        )

    return {
        "id": row.id,
        "para": row.para,
        "fecha_alta": row.fecha_alta,
        "cliente": row.cliente,
        "telefono": row.telefono,
        "prioridad": row.prioridad,
        "dispositivo": row.dispositivo,
        "diagnostico": row.diagnostico,
        "mantenimiento": row.mantenimiento,
        "tecnico_asignado": row.tecnico_asignado,
        "estado": row.estado,
        "ultima_edicion": ultima_edicion,
    }


@router.get("", response_model=list[EntradaOut])
def listar_entradas(db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    registros = db.query(EntradaTallerDB).all()
    return [_serializar_entrada(r) for r in registros]


@router.post("", response_model=EntradaOut, status_code=status.HTTP_201_CREATED)
def crear_entrada(payload: EntradaCreate, db: Session = Depends(get_db)) -> dict[str, Any]:
    nueva = EntradaTallerDB(
        id=payload.id,
        para=payload.para,
        fecha_alta=payload.fecha_alta,
        cliente=payload.cliente,
        telefono=payload.telefono,
        prioridad=payload.prioridad,
        dispositivo=payload.dispositivo,
        diagnostico=payload.diagnostico,
        mantenimiento=payload.mantenimiento,
        tecnico_asignado=payload.tecnico_asignado,
        estado=payload.estado,
    )
    db.add(nueva)
    db.commit()
    db.refresh(nueva)
    return _serializar_entrada(nueva)


@router.patch("/{entrada_id:path}", response_model=EntradaOut)
def actualizar_entrada(
    entrada_id: str,
    payload: EntradaUpdate,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    registro = db.query(EntradaTallerDB).filter(EntradaTallerDB.id == entrada_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")

    datos = payload.model_dump(exclude_unset=True)
    editado_por = datos.pop("editado_por", None) or registro.tecnico_asignado or "Soporte IT"

    for campo, valor in datos.items():
        setattr(registro, campo, valor)

    registro.editado_por = editado_por
    registro.editado_en = datetime.now().strftime("%d/%m/%Y %H:%M:%S")

    db.commit()
    db.refresh(registro)
    return _serializar_entrada(registro)


@router.delete("/{entrada_id:path}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_entrada(entrada_id: str, db: Session = Depends(get_db)) -> None:
    registro = db.query(EntradaTallerDB).filter(EntradaTallerDB.id == entrada_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")

    db.delete(registro)
    db.commit()