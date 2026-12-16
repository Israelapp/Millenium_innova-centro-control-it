import json
import os
import socket
import sys
import threading
import time
import urllib.request
from dataclasses import dataclass
from pathlib import Path

import uvicorn
import webview

from red_local import iniciar_respondedor, localizar_servidor

# Puerto fijo en modo red: los clientes necesitan saber dónde está el servidor
# y el firewall necesita una regla concreta (la crea el instalador).
PUERTO_RED = 8765
MODOS_VALIDOS = {"local", "servidor", "cliente"}
TITULO = "Centro de Control IT · Millenium Innova"


@dataclass
class Configuracion:
    """Cómo arranca este equipo.

    - local:    backend propio solo para este PC (comportamiento original).
    - servidor: backend propio abierto a la red; guarda la BD compartida.
    - cliente:  sin backend; abre la interfaz servida por el PC servidor.
    """

    modo: str = "local"
    servidor: str = ""
    puerto: int = PUERTO_RED


def ruta_configuracion() -> Path:
    """config.json común a todos los usuarios del equipo (lo escribe el instalador)."""
    return Path(os.getenv("PROGRAMDATA") or r"C:\ProgramData") / "CentroControlIT" / "config.json"


def leer_configuracion() -> Configuracion:
    """Lee config.json y devuelve una Configuracion válida.

    El instalador escribe algo como:
        {"modo": "cliente", "servidor": "", "puerto": 8765}

    En modo cliente "servidor" es opcional: vacío = búsqueda automática en la red.
    """
    ruta = ruta_configuracion()
    # Sin archivo (desarrollo o instalación antigua): modo local, como antes.
    if not ruta.is_file():
        return Configuracion()

    # Un archivo roto es un error visible: caer en "local" sin avisar haría que
    # un cliente guardase datos en una BD propia sin que nadie lo notara.
    try:
        data = json.loads(ruta.read_text(encoding="utf-8-sig"))
        modo = str(data.get("modo", "local")).strip().lower()
        servidor = str(data.get("servidor", "")).strip()
        puerto = int(data.get("puerto", PUERTO_RED))
    except (OSError, ValueError, TypeError, AttributeError) as exc:
        raise RuntimeError(
            f"El archivo de configuración no es válido:\n{ruta}\n\n{exc}\n\n"
            "Vuelve a ejecutar el instalador para configurarlo de nuevo."
        ) from exc

    if modo not in MODOS_VALIDOS:
        raise RuntimeError(
            f"Modo desconocido '{modo}' en {ruta}.\n\n"
            f"Valores permitidos: {', '.join(sorted(MODOS_VALIDOS))}."
        )
    if not 1 <= puerto <= 65535:
        raise RuntimeError(f"Puerto no válido ({puerto}) en {ruta}.")

    return Configuracion(modo=modo, servidor=servidor, puerto=puerto)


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


def puerto_ocupado(puerto: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        try:
            s.bind(("0.0.0.0", puerto))
        except OSError:
            return True
    return False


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


def arrancar_backend(base_dir: Path, cfg: Configuracion) -> tuple[Servidor, str]:
    """Arranca FastAPI en un hilo y devuelve (servidor, url local para la ventana)."""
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

    # IMPORTANTE: establecer FRONTEND_DIST ANTES de importar app.main.
    # main.py resuelve la ruta del frontend en tiempo de importación; si se
    # importa antes, ignora esta variable y en el exe empaquetado (PyInstaller)
    # cae al fallback incorrecto y la ruta "/" devuelve JSON (detail Not Found).
    os.environ["FRONTEND_DIST"] = str(frontend_dist)

    # Import diferido: crear/migrar la BD solo cuando este equipo la aloja
    # (un cliente no debe generar una base de datos local vacía).
    from app.main import app as fastapi_app

    if cfg.modo == "servidor":
        host, puerto = "0.0.0.0", cfg.puerto
        if puerto_ocupado(puerto):
            raise RuntimeError(
                f"El puerto {puerto} ya está en uso.\n\n"
                "¿Está ya abierto Centro de Control IT en este equipo? "
                "Ciérralo y vuelve a intentarlo."
            )
    else:
        host, puerto = "127.0.0.1", puerto_libre()

    servidor = Servidor(
        uvicorn.Config(
            fastapi_app,
            host=host,
            port=puerto,
            log_level="warning",
            access_log=False,
        )
    )
    threading.Thread(target=servidor.run, daemon=True).start()

    url = f"http://127.0.0.1:{puerto}/"
    if not esperar_servidor(f"{url}api/health"):
        raise RuntimeError(
            "El servidor local no arrancó a tiempo.\n\n"
            "Comprueba que no haya otro programa usando el puerto y vuelve a intentarlo."
        )
    return servidor, url


def main() -> None:
    base_dir = _base_dir()

    # Asegura imports y rutas estables (dev y empaquetado).
    if str(base_dir) not in sys.path:
        sys.path.insert(0, str(base_dir))
    try:
        os.chdir(base_dir)
    except OSError:
        pass

    cfg = leer_configuracion()
    servidor: Servidor | None = None
    titulo = TITULO

    if cfg.modo == "cliente":
        # Sin depender de una IP fija: última dirección válida, nombre del equipo
        # configurado o búsqueda automática en la red local.
        encontrado = localizar_servidor(cfg.servidor, cfg.puerto)
        if encontrado is None:
            raise RuntimeError(
                "No se encuentra el servidor de Centro de Control IT en la red.\n\n"
                "Comprueba que:\n"
                " • El ordenador servidor está encendido y con Centro de Control IT abierto.\n"
                " • Este equipo está conectado a la red de la oficina "
                "(desde fuera de la oficina no se puede conectar).\n"
                " • En el servidor se ha ejecutado \"Reparar conexion de red\".\n\n"
                f"Configuración: {ruta_configuracion()}"
            )
        host, puerto = encontrado
        url = f"http://{host}:{puerto}/"
        titulo += f" · conectado a {host}"
    else:
        servidor, url = arrancar_backend(base_dir, cfg)
        if cfg.modo == "servidor":
            titulo += f" · SERVIDOR {socket.gethostname()} (no cerrar)"
            # Responde a los clientes que buscan el servidor por la red.
            try:
                iniciar_respondedor(cfg.puerto)
            except OSError:
                pass  # Sin descubrimiento los clientes aún pueden usar nombre o caché.

    ventana = webview.create_window(
        title=titulo,
        url=url,
        width=1400,
        height=900,
        min_size=(1100, 700),
        background_color="#0f172a",
        # Cerrar el servidor deja sin servicio a los demás equipos: pide confirmación.
        confirm_close=cfg.modo == "servidor",
    )

    def al_cerrar():
        if servidor is not None:
            servidor.should_exit = True

    ventana.events.closing += al_cerrar
    # pywebview cancela por defecto TODAS las descargas (PDF/Word no se guardaban).
    # Con esto se abre el diálogo "Guardar como" en la carpeta Descargas.
    webview.settings["ALLOW_DOWNLOADS"] = True
    webview.start()
    if servidor is not None:
        servidor.should_exit = True


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        # Solo el mensaje claro: sin "Unhandled exception" ni traceback.
        _mostrar_error(str(exc))
        sys.exit(1)
