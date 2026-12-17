import os
import sys
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import models  # noqa: F401  (registra las tablas antes de crearlas)
from .database import (
    Base,
    asegurar_columnas_nuevas,
    crear_copia_seguridad,
    engine,
    extraer_pedidos_legacy,
    normalizar_estados_entradas,
    reinsertar_pedidos_legacy,
)
from .routers import entradas, llamadas, pedidos

crear_copia_seguridad()
pedidos_legacy = extraer_pedidos_legacy()
Base.metadata.create_all(bind=engine)
asegurar_columnas_nuevas()
normalizar_estados_entradas()
reinsertar_pedidos_legacy(pedidos_legacy)

app = FastAPI(title="Centro de Control y Gestión IT API", version="1.0.0")

origins_env = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
allow_origins = [o.strip() for o in origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(entradas.router, prefix="/api")
app.include_router(llamadas.router, prefix="/api")
app.include_router(pedidos.router, prefix="/api")


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "app": "centro-control-it"}


# Sirve la interfaz compilada (frontend/dist) cuando existe. Así la app
# funciona como escritorio o como web local sin depender de Vite.
def _resolver_frontend_dist() -> Path:
    env = os.getenv("FRONTEND_DIST", "").strip()
    candidatos: list[Path] = []
    if env:
        candidatos.append(Path(env))
    # Código fuente: backend/app/main.py -> ../../frontend/dist
    candidatos.append(Path(__file__).resolve().parent.parent.parent / "frontend" / "dist")
    # PyInstaller (onedir): datos en _MEIPASS/frontend/dist
    meipass = getattr(sys, "_MEIPASS", None)
    if meipass:
        candidatos.append(Path(meipass) / "frontend" / "dist")
    # Junto al ejecutable (por si acaso)
    if getattr(sys, "frozen", False):
        candidatos.append(Path(sys.executable).resolve().parent / "frontend" / "dist")
    for p in candidatos:
        if (p / "index.html").is_file():
            return p
    return candidatos[0] if candidatos else Path("frontend/dist")


FRONTEND_DIST = _resolver_frontend_dist()

if FRONTEND_DIST.is_dir():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/", include_in_schema=False)
    def servir_index() -> FileResponse:
        return FileResponse(FRONTEND_DIST / "index.html")

    @app.get("/{full_path:path}", include_in_schema=False)
    def servir_spa(full_path: str) -> FileResponse:
        if full_path.startswith("api"):
            raise HTTPException(status_code=404, detail="No encontrado")

        archivo = (FRONTEND_DIST / full_path).resolve()
        if full_path and archivo.is_file() and FRONTEND_DIST.resolve() in archivo.parents:
            return FileResponse(archivo)

        return FileResponse(FRONTEND_DIST / "index.html")
