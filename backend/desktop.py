import os
import socket
import sys
import threading
import time
import urllib.request
from pathlib import Path

import uvicorn
import webview

from app.main import app as fastapi_app


def _mostrar_error(mensaje: str) -> None:
    """Muestra un error visible incluso cuando se ejecuta con pythonw.exe."""
    try:
        import ctypes

        ctypes.windll.user32.MessageBoxW(None, mensaje, "Centro de Control IT", 0x10)
    except Exception:
        pass
    print(mensaje, file=sys.stderr)


def _base_dir() -> Path:
    # PyInstaller (onefile/onedir) extrae los datos en _MEIPASS.
    if getattr(sys, "frozen", False):
        return Path(getattr(sys, "_MEIPASS", Path(sys.executable).resolve().parent))
    return Path(__file__).resolve().parent


def puerto_libre() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def esperar_servidor(url: str, timeout: float = 30.0) -> bool:
    limite = time.time() + timeout
    while time.time() < limite:
        try:
            with urllib.request.urlopen(url, timeout=1) as resp:
                if 200 <= resp.status < 300:
                    return True
        except Exception:
            time.sleep(0.2)
    return False


class Servidor(uvicorn.Server):
    def install_signal_handlers(self) -> None:
        # pywebview controla el ciclo de vida; no tocar señales del proceso.
        return


def main() -> None:
    base_dir = _base_dir()

    # Asegura imports y rutas estables (dev y empaquetado).
    if str(base_dir) not in sys.path:
        sys.path.insert(0, str(base_dir))
    try:
        os.chdir(base_dir)
    except OSError:
        pass

    # En modo dev: backend/desktop.py -> frontend/dist está en ../frontend/dist.
    # En modo empaquetado: incluimos frontend/dist dentro del bundle.
    candidatos_dist = [
        base_dir / "frontend" / "dist",
        base_dir.parent / "frontend" / "dist",
    ]
    frontend_dist = next((p for p in candidatos_dist if (p / "index.html").is_file()), None)

    if frontend_dist is None:
        raise RuntimeError(
            "No se encontró la interfaz compilada (frontend/dist/index.html).\n\n"
            "Reinstala la aplicación o, si es modo desarrollo, ejecuta:\n"
            "  cd frontend\n"
            "  npm run build"
        )

    os.environ.setdefault("FRONTEND_DIST", str(frontend_dist))

    puerto = puerto_libre()
    config = uvicorn.Config(
        fastapi_app,
        host="127.0.0.1",
        port=puerto,
        log_level="warning",
        access_log=False,
    )
    servidor = Servidor(config)

    hilo = threading.Thread(target=servidor.run, daemon=True)
    hilo.start()

    url = f"http://127.0.0.1:{puerto}/"
    if not esperar_servidor(f"{url}api/health"):
        raise RuntimeError(
            "El servidor local no arrancó a tiempo.\n\n"
            "Comprueba que no haya otro programa usando el puerto y vuelve a intentarlo."
        )

    ventana = webview.create_window(
        title="Centro de Control IT · Millenium Innova",
        url=url,
        width=1400,
        height=900,
        min_size=(1100, 700),
        background_color="#0f172a",
    )

    def al_cerrar():
        servidor.should_exit = True

    ventana.events.closing += al_cerrar
    webview.start()
    servidor.should_exit = True


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        _mostrar_error(str(exc))
        raise
