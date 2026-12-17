import os
import sqlite3
import sys
from collections.abc import Generator
from contextlib import closing
from datetime import datetime
from pathlib import Path
from typing import Any
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

def _ruta_base_datos() -> Path:
    """Resuelve la ruta de la BD SQLite.

    - DATABASE_URL tiene prioridad (permite sobrescribir).
    - App empaquetada (PyInstaller): guarda en LOCALAPPDATA para que sea
      escribible y por usuario, aunque se instale en Program Files.
    - Modo desarrollo: guarda junto al backend (como antes).
    Si existe una BD antigua junto al backend y aún no hay BD en la ruta
    nueva, se reutiliza la antigua para no perder datos.
    """
    base = Path(os.getenv("LOCALAPPDATA") or (Path.home() / "AppData" / "Local")) / "CentroControlIT"
    ruta_empaquetada = base / "control_it.db"

    if getattr(sys, "frozen", False):
        base.mkdir(parents=True, exist_ok=True)
        return ruta_empaquetada

    ruta_desarrollo = DIRECTORIO_BACKEND / "control_it.db"
    # Si ya hay una BD de usuario (migrada) úsala; si no, conserva la de desarrollo.
    if ruta_empaquetada.is_file() and not ruta_desarrollo.is_file():
        return ruta_empaquetada
    return ruta_desarrollo


# La base de datos vive siempre en una ruta estable, sin depender de la carpeta
# desde la que se lance el proceso. DATABASE_URL permite sobrescribirla.
DIRECTORIO_BACKEND = Path(__file__).resolve().parent.parent
RUTA_BASE_DATOS = _ruta_base_datos()

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{RUTA_BASE_DATOS.as_posix()}")

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Copias de seguridad autom?ticas de la base SQLite (se conservan las ?ltimas).
MAX_COPIAS_SEGURIDAD = 7
# Las copias se guardan junto a la BD (escribible tanto en dev como instalado).
DIRECTORIO_COPIAS = RUTA_BASE_DATOS.parent / "backups"


def crear_copia_seguridad() -> Path | None:
    """Copia la base SQLite antes de arrancar el backend.

    Evita pérdidas por borrados accidentales o corrupción. Solo actúa con
    SQLite y devuelve la ruta de la copia creada (o None si no aplica).
    """
    if engine.dialect.name != "sqlite":
        return None

    archivo = engine.url.database
    if not archivo:
        return None

    origen = Path(archivo)
    if not origen.is_file() or origen.stat().st_size == 0:
        return None

    try:
        DIRECTORIO_COPIAS.mkdir(parents=True, exist_ok=True)
        marca = datetime.now().strftime("%Y%m%d-%H%M%S")
        destino = DIRECTORIO_COPIAS / f"{origen.stem}-{marca}.db"

        # API de backup de SQLite: obtiene una copia consistente incluso si la
        # base está en uso, sin depender de copiar el archivo a mano.
        with closing(sqlite3.connect(origen)) as con_origen, closing(
            sqlite3.connect(destino)
        ) as con_destino:
            con_origen.backup(con_destino)

        copias = sorted(DIRECTORIO_COPIAS.glob(f"{origen.stem}-*.db"))
        for antigua in copias[:-MAX_COPIAS_SEGURIDAD]:
            antigua.unlink(missing_ok=True)
    except (OSError, sqlite3.Error) as exc:
        # Una copia fallida nunca debe impedir que arranque la aplicación.
        print(f"[aviso] No se pudo crear la copia de seguridad: {exc}")
        return None

    return destino


def extraer_pedidos_legacy() -> list[dict[str, Any]]:
    """Extrae los pedidos del esquema antiguo (un artículo por pedido).

    Devuelve las filas para poder reinsertarlas como pedidos con líneas.
    Si el esquema ya es el nuevo, no hace nada.
    """
    inspector = inspect(engine)
    if "pedidos_taller" not in inspector.get_table_names():
        return []

    columnas = {columna["name"] for columna in inspector.get_columns("pedidos_taller")}
    if "articulo" not in columnas:
        return []

    with engine.begin() as conexion:
        filas = [
            dict(fila)
            for fila in conexion.execute(
                text(
                    "SELECT id, cliente, telefono, categoria, articulo, cantidad, "
                    "estado, fecha, editado_por, editado_en FROM pedidos_taller"
                )
            )
            .mappings()
            .all()
        ]
        conexion.execute(text("DROP TABLE pedidos_taller"))

    return filas


def reinsertar_pedidos_legacy(filas: list[dict[str, Any]]) -> None:
    """Convierte cada pedido antiguo en un pedido con una única línea."""
    if not filas:
        return

    with engine.begin() as conexion:
        for fila in filas:
            conexion.execute(
                text(
                    "INSERT INTO pedidos_taller "
                    "(id, cliente, telefono, fecha, editado_por, editado_en) "
                    "VALUES (:id, :cliente, :telefono, :fecha, :editado_por, :editado_en)"
                ),
                {
                    "id": fila["id"],
                    "cliente": fila["cliente"],
                    "telefono": fila["telefono"],
                    "fecha": fila["fecha"],
                    "editado_por": fila["editado_por"],
                    "editado_en": fila["editado_en"],
                },
            )
            conexion.execute(
                text(
                    "INSERT INTO pedido_items "
                    "(pedido_id, categoria, articulo, cantidad, estado, orden) "
                    "VALUES (:pedido_id, :categoria, :articulo, :cantidad, :estado, 0)"
                ),
                {
                    "pedido_id": fila["id"],
                    "categoria": fila["categoria"],
                    "articulo": fila["articulo"],
                    "cantidad": fila["cantidad"] or 1,
                    "estado": fila["estado"],
                },
            )


# Columnas añadidas después de la primera versión. create_all() no modifica
# tablas existentes, así que se añaden a mano en bases de datos ya creadas.
COLUMNAS_NUEVAS: dict[str, dict[str, str]] = {
    "entradas_taller": {"telefono": "VARCHAR(40)", "fecha_finalizacion": "VARCHAR(40)"},
    "llamadas_taller": {"fecha_finalizacion": "VARCHAR(40)"},
}


def asegurar_columnas_nuevas() -> None:
    """Añade (sin perder datos) las columnas que falten en tablas antiguas."""
    inspector = inspect(engine)
    tablas = set(inspector.get_table_names())
    with engine.begin() as conexion:
        for tabla, columnas in COLUMNAS_NUEVAS.items():
            if tabla not in tablas:
                continue
            existentes = {c["name"] for c in inspector.get_columns(tabla)}
            for nombre, tipo in columnas.items():
                if nombre not in existentes:
                    conexion.execute(text(f"ALTER TABLE {tabla} ADD COLUMN {nombre} {tipo}"))


def normalizar_estados_entradas() -> dict[str, int]:
    """Corrige estados guardados con un nombre distinto al oficial.

    Versiones anteriores guardaban "Completado" al marcar una entrada como
    solucionada, pero el panel solo reconoce "Finalizada": esas entradas nunca
    llegaban a FINALIZADAS. Aquí se traducen al valor oficial sin tocar ningún
    otro dato. Solo se finalizan las que un técnico marcó explícitamente como
    terminadas; las que tienen texto de resolución pero siguen "En proceso" NO
    se cambian (no hay confirmación de que estén terminadas).
    """
    from .estados import FINALIZADA, normalizar_estado

    resumen = {"finalizadas": 0, "otros_corregidos": 0, "con_resolucion_sin_finalizar": 0}
    tablas = set(inspect(engine).get_table_names())

    # Llamadas: mismo error ("Completado"/"Pendiente"). No tienen campo de
    # solución, así que solo se traducen los nombres de estado.
    if "llamadas_taller" in tablas:
        with engine.begin() as conexion:
            for fila in conexion.execute(text("SELECT id, estado FROM llamadas_taller")).mappings().all():
                oficial = normalizar_estado(fila["estado"])
                if not oficial or oficial == fila["estado"]:
                    continue
                if oficial == FINALIZADA:
                    conexion.execute(
                        text(
                            "UPDATE llamadas_taller SET estado = :e, "
                            "fecha_finalizacion = COALESCE(fecha_finalizacion, editado_en) WHERE id = :id"
                        ),
                        {"e": oficial, "id": fila["id"]},
                    )
                    resumen["finalizadas"] += 1
                else:
                    conexion.execute(
                        text("UPDATE llamadas_taller SET estado = :e WHERE id = :id"),
                        {"e": oficial, "id": fila["id"]},
                    )
                    resumen["otros_corregidos"] += 1

    if "entradas_taller" not in tablas:
        return resumen

    with engine.begin() as conexion:
        filas = conexion.execute(
            text("SELECT id, estado, mantenimiento, editado_en, fecha_finalizacion FROM entradas_taller")
        ).mappings().all()
        for fila in filas:
            oficial = normalizar_estado(fila["estado"])
            if oficial and oficial != fila["estado"]:
                if oficial == FINALIZADA:
                    # Fecha real desconocida: se usa la de la última modificación,
                    # que es cuando se pulsó el estado.
                    conexion.execute(
                        text(
                            "UPDATE entradas_taller SET estado = :e, "
                            "fecha_finalizacion = COALESCE(fecha_finalizacion, editado_en) WHERE id = :id"
                        ),
                        {"e": oficial, "id": fila["id"]},
                    )
                    resumen["finalizadas"] += 1
                else:
                    conexion.execute(
                        text("UPDATE entradas_taller SET estado = :e WHERE id = :id"),
                        {"e": oficial, "id": fila["id"]},
                    )
                    resumen["otros_corregidos"] += 1
            elif oficial != FINALIZADA and (fila["mantenimiento"] or "").strip():
                resumen["con_resolucion_sin_finalizar"] += 1

    if resumen["finalizadas"] or resumen["otros_corregidos"]:
        print(f"[migracion] estados de entradas corregidos: {resumen}", flush=True)
    return resumen


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()