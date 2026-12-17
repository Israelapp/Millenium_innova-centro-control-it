from datetime import datetime
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..estados import FINALIZADA, PENDIENTE, normalizar_estado
from ..models import EntradaTallerDB
from ..schemas import EntradaCreate, EntradaOut, EntradaUpdate, RegistroEdicionOut

router = APIRouter(prefix="/entradas", tags=["Entradas de Taller"])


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


def _exigir_solucion(mantenimiento: str | None) -> None:
    if not (mantenimiento or "").strip():
        raise HTTPException(
            status_code=422,
            detail="Para finalizar la entrada indica la solución o el trabajo realizado.",
        )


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
        "fecha_finalizacion": row.fecha_finalizacion,
        "ultima_edicion": ultima_edicion,
    }


@router.get("", response_model=list[EntradaOut])
def listar_entradas(db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    registros = db.query(EntradaTallerDB).all()
    return [_serializar_entrada(r) for r in registros]


@router.post("", response_model=EntradaOut, status_code=status.HTTP_201_CREATED)
def crear_entrada(payload: EntradaCreate, db: Session = Depends(get_db)) -> dict[str, Any]:
    if db.get(EntradaTallerDB, payload.id) is not None:
        # Evita duplicados (p. ej. doble clic o reintento de red).
        raise HTTPException(status_code=409, detail="Ya existe una entrada con ese identificador")
    estado = _estado_valido(payload.estado or PENDIENTE)
    if estado == FINALIZADA:
        _exigir_solucion(payload.mantenimiento)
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
        estado=estado,
        fecha_finalizacion=_ahora() if estado == FINALIZADA else None,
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
    datos.pop("fecha_finalizacion", None)  # la fija el servidor, no el cliente

    estado_anterior = normalizar_estado(registro.estado)
    if datos.get("estado") is not None:
        datos["estado"] = _estado_valido(datos["estado"])
    else:
        datos.pop("estado", None)
    estado_nuevo = datos.get("estado", estado_anterior)

    if estado_nuevo == FINALIZADA and estado_anterior != FINALIZADA:
        _exigir_solucion(datos.get("mantenimiento", registro.mantenimiento))

    for campo, valor in datos.items():
        setattr(registro, campo, valor)

    if estado_nuevo == FINALIZADA and estado_anterior != FINALIZADA:
        registro.fecha_finalizacion = _ahora()
    elif estado_nuevo != FINALIZADA:
        registro.fecha_finalizacion = None  # reabierta: deja de contar como finalizada

    registro.editado_por = editado_por
    registro.editado_en = _ahora()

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