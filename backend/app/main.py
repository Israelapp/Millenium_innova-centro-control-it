import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, crear_copia_seguridad, engine
from .routers import entradas, llamadas, pedidos

crear_copia_seguridad()
Base.metadata.create_all(bind=engine)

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