from datetime import datetime
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import PedidoItemDB, PedidoTallerDB
from ..schemas import (
    PedidoCreate,
    PedidoItemOut,
    PedidoItemUpdate,
    PedidoOut,
    PedidoUpdate,
    RegistroEdicionOut,
)

router = APIRouter(prefix="/pedidos", tags=["Pedidos de Taller"])


def _serializar_pedido(row: PedidoTallerDB) -> dict[str, Any]:
    ultima_edicion = None
    if getattr(row, "editado_por", None) and getattr(row, "editado_en", None):
        ultima_edicion = RegistroEdicionOut(
            tecnico=row.editado_por,
            fecha=row.editado_en,
        )

    items = [
        PedidoItemOut(
            id=item.id,
            categoria=item.categoria,
            articulo=item.articulo,
            cantidad=item.cantidad,
            estado=item.estado,
        )
        for item in row.items
    ]

    return {
        "id": row.id,
        "cliente": row.cliente,
        "telefono": row.telefono,
        "fecha": row.fecha,
        "items": items,
        "ultima_edicion": ultima_edicion,
    }


def _validar_items(items: list[Any]) -> None:
    if not items:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="El pedido debe tener al menos un artículo",
        )


def _crear_item(item: Any, orden: int) -> PedidoItemDB:
    return PedidoItemDB(
        categoria=item.categoria,
        articulo=item.articulo,
        cantidad=max(1, int(item.cantidad)),
        estado=item.estado,
        orden=orden,
    )


@router.get("", response_model=list[PedidoOut])
def listar_pedidos(db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    registros = db.query(PedidoTallerDB).all()
    return [_serializar_pedido(r) for r in registros]


@router.post("", response_model=PedidoOut, status_code=status.HTTP_201_CREATED)
def crear_pedido(payload: PedidoCreate, db: Session = Depends(get_db)) -> dict[str, Any]:
    _validar_items(payload.items)

    nuevo = PedidoTallerDB(
        id=payload.id,
        cliente=payload.cliente,
        telefono=payload.telefono,
        fecha=payload.fecha,
    )
    for orden, item in enumerate(payload.items):
        nuevo.items.append(_crear_item(item, orden))

    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return _serializar_pedido(nuevo)


@router.patch("/{pedido_id}/items/{item_id}", response_model=PedidoOut)
def actualizar_item_pedido(
    pedido_id: str,
    item_id: int,
    payload: PedidoItemUpdate,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    registro = db.query(PedidoTallerDB).filter(PedidoTallerDB.id == pedido_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    item = (
        db.query(PedidoItemDB)
        .filter(PedidoItemDB.id == item_id, PedidoItemDB.pedido_id == pedido_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Artículo no encontrado")

    datos = payload.model_dump(exclude_unset=True)
    editado_por = datos.pop("editado_por", None) or "Soporte IT"

    for campo, valor in datos.items():
        if valor is not None:
            if campo == "cantidad":
                valor = max(1, int(valor))
            setattr(item, campo, valor)

    registro.editado_por = editado_por
    registro.editado_en = datetime.now().strftime("%d/%m/%Y %H:%M:%S")

    db.commit()
    db.refresh(registro)
    return _serializar_pedido(registro)


@router.patch("/{pedido_id}", response_model=PedidoOut)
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
    items = datos.pop("items", None)

    for campo in ("cliente", "telefono", "fecha"):
        valor = datos.get(campo)
        if valor is not None:
            setattr(registro, campo, valor)

    if items is not None:
        _validar_items(items)
        registro.items.clear()
        for orden, item in enumerate(items):
            registro.items.append(
                PedidoItemDB(
                    categoria=item["categoria"],
                    articulo=item["articulo"],
                    cantidad=max(1, int(item["cantidad"])),
                    estado=item["estado"],
                    orden=orden,
                )
            )

    registro.editado_por = editado_por
    registro.editado_en = datetime.now().strftime("%d/%m/%Y %H:%M:%S")

    db.commit()
    db.refresh(registro)
    return _serializar_pedido(registro)


@router.delete("/{pedido_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_pedido(pedido_id: str, db: Session = Depends(get_db)) -> None:
    registro = db.query(PedidoTallerDB).filter(PedidoTallerDB.id == pedido_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    db.delete(registro)
    db.commit()
