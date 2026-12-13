import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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