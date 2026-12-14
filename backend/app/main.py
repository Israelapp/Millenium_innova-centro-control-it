import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import models  # noqa: F401  (registra las tablas antes de crearlas)
from .database import (
    Base,
    crear_copia_seguridad,
    engine,
    extraer_pedidos_legacy,
    reinsertar_pedidos_legacy,
)
from .routers import entradas, llamadas, pedidos

crear_copia_seguridad()
pedidos_legacy = extraer_pedidos_legacy()
Base.metadata.create_all(bind=engine)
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
    return {"status": "ok"}


# Sirve la interfaz compilada (frontend/dist) cuando existe. Así la app
# funciona como escritorio o como web local sin depender de Vite.
FRONTEND_DIST = Path(
    os.getenv(
        "FRONTEND_DIST",
        str(Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"),
    )
)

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
