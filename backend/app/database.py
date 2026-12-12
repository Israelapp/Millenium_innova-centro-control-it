import os
import sqlite3
from collections.abc import Generator
from contextlib import closing
from datetime import datetime
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

# La base de datos vive siempre junto al backend, sin depender de la carpeta
# desde la que se lance el proceso. DATABASE_URL permite sobrescribirla.
DIRECTORIO_BACKEND = Path(__file__).resolve().parent.parent
RUTA_BASE_DATOS = DIRECTORIO_BACKEND / "control_it.db"

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{RUTA_BASE_DATOS.as_posix()}")

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Copias de seguridad automáticas de la base SQLite (se conservan las últimas).
MAX_COPIAS_SEGURIDAD = 7
DIRECTORIO_COPIAS = DIRECTORIO_BACKEND / "backups"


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


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()