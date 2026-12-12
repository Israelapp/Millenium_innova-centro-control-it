import os
import uvicorn


if __name__ == "__main__":
    # En uso normal no hace falta recargar: evita procesos duplicados y
    # reinicios inesperados. Para desarrollo: set RELOAD=1 antes de arrancar.
    recarga = os.getenv("RELOAD", "").strip().lower() in {"1", "true", "yes", "si", "sí"}

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=recarga,
    )
