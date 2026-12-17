from sqlalchemy import Column, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from .database import Base


class EntradaTallerDB(Base):
    __tablename__ = "entradas_taller"

    id = Column(String(32), primary_key=True, index=True)
    para = Column(String(100), nullable=False, default="MILLENIUM")
    fecha_alta = Column(String(32), nullable=False)
    cliente = Column(String(120), nullable=False)
    telefono = Column(String(40), nullable=True)
    prioridad = Column(String(20), nullable=False, default="Media")
    dispositivo = Column(String(150), nullable=False)
    diagnostico = Column(Text, nullable=True)
    mantenimiento = Column(Text, nullable=True)
    tecnico_asignado = Column(String(100), nullable=True)
    estado = Column(String(30), nullable=False, default="Sin iniciar")
    editado_por = Column(String(100), nullable=True)
    editado_en = Column(String(40), nullable=True)
    fecha_finalizacion = Column(String(40), nullable=True)


class LlamadaTallerDB(Base):
    __tablename__ = "llamadas_taller"

    id = Column(String(32), primary_key=True, index=True)
    cliente = Column(String(120), nullable=False)
    telefono = Column(String(40), nullable=False)
    empresa = Column(String(100), nullable=False)
    motivo = Column(Text, nullable=False)
    prioridad = Column(String(20), nullable=False, default="Media")
    tecnico_asignado = Column(String(100), nullable=True)
    estado = Column(String(30), nullable=False, default="Pendiente")
    fecha = Column(String(32), nullable=False)
    editado_por = Column(String(100), nullable=True)
    editado_en = Column(String(40), nullable=True)
    fecha_finalizacion = Column(String(40), nullable=True)


class PedidoTallerDB(Base):
    __tablename__ = "pedidos_taller"

    id = Column(String(32), primary_key=True, index=True)
    cliente = Column(String(120), nullable=False)
    telefono = Column(String(40), nullable=False, default="Sin teléfono")
    fecha = Column(String(32), nullable=False)
    editado_por = Column(String(100), nullable=True)
    editado_en = Column(String(40), nullable=True)

    items = relationship(
        "PedidoItemDB",
        back_populates="pedido",
        cascade="all, delete-orphan",
        order_by="PedidoItemDB.orden",
        lazy="selectin",
    )


class PedidoItemDB(Base):
    __tablename__ = "pedido_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    pedido_id = Column(
        String(32),
        ForeignKey("pedidos_taller.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    categoria = Column(String(30), nullable=False, default="Otro")
    articulo = Column(String(150), nullable=False)
    cantidad = Column(Integer, nullable=False, default=1)
    estado = Column(String(30), nullable=False, default="Pendiente")
    orden = Column(Integer, nullable=False, default=0)

    pedido = relationship("PedidoTallerDB", back_populates="items")