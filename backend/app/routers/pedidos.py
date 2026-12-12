from datetime import datetime
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import PedidoTallerDB
from ..schemas import PedidoCreate, PedidoOut, PedidoUpdate, RegistroEdicionOut

router = APIRouter(prefix="/pedidos", tags=["Pedidos de Taller"])


def _serializar_pedido(row: PedidoTallerDB) -> dict[str, Any]:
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
        "categoria": row.categoria,
        "articulo": row.articulo,
        "cantidad": row.cantidad,
        "estado": row.estado,
        "fecha": row.fecha,
        "ultima_edicion": ultima_edicion,
    }


@router.get("", response_model=list[PedidoOut])
def listar_pedidos(db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    registros = db.query(PedidoTallerDB).all()
    return [_serializar_pedido(r) for r in registros]


@router.post("", response_model=PedidoOut, status_code=status.HTTP_201_CREATED)
def crear_pedido(payload: PedidoCreate, db: Session = Depends(get_db)) -> dict[str, Any]:
    nuevo = PedidoTallerDB(
        id=payload.id,
        cliente=payload.cliente,
        telefono=payload.telefono,
        categoria=payload.categoria,
        articulo=payload.articulo,
        cantidad=payload.cantidad,
        estado=payload.estado,
        fecha=payload.fecha,
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return _serializar_pedido(nuevo)


@router.patch("/{pedido_id:path}", response_model=PedidoOut)
def actualizar_pedido(
    pedido_id: str,
    payload: PedidoUpdate,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    registro = db.query(PedidoTallerDB).filter(PedidoTallerDB.id == pedido_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    datos = payload.model_dump(exclude_unset=True)
    editado_por = datos.pop("editado_por", None) or "Soporte IT"

    for campo, valor in datos.items():
        setattr(registro, campo, valor)

    registro.editado_por = editado_por
    registro.editado_en = datetime.now().strftime("%d/%m/%Y %H:%M:%S")

    db.commit()
    db.refresh(registro)
    return _serializar_pedido(registro)


@router.delete("/{pedido_id:path}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_pedido(pedido_id: str, db: Session = Depends(get_db)) -> None:
    registro = db.query(PedidoTallerDB).filter(PedidoTallerDB.id == pedido_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    db.delete(registro)
    db.commit()
