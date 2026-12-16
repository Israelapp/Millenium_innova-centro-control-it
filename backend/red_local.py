"""Localizar el servidor de Centro de Control IT en la red local sin conocer su IP.

Orden de búsqueda en un cliente:
  1. La última dirección que funcionó (caché por usuario, no necesita permisos).
  2. El nombre o IP escrito en la configuración, si hay alguno
     (Windows resuelve nombres de equipo de la red local).
  3. Descubrimiento automático: un mensaje UDP de difusión al que solo
     responde un Centro de Control IT abierto en modo servidor.

Así la IP del servidor puede cambiar (DHCP del router) sin tocar nada.
"""

from __future__ import annotations

import json
import os
import socket
import threading
import time
import urllib.request
from pathlib import Path

PUERTO_DESCUBRIMIENTO = 8766
MENSAJE_BUSQUEDA = b"MILLENIUM_INNOVA_BUSCAR_SERVIDOR_V1"
PREFIJO_RESPUESTA = "MILLENIUM_INNOVA_SERVIDOR_V1"


def ruta_cache() -> Path:
    base = Path(os.getenv("LOCALAPPDATA") or (Path.home() / "AppData" / "Local"))
    return base / "CentroControlIT" / "ultimo_servidor.json"


def leer_cache() -> tuple[str, int] | None:
    try:
        data = json.loads(ruta_cache().read_text(encoding="utf-8"))
        return str(data["host"]), int(data["puerto"])
    except (OSError, ValueError, KeyError, TypeError):
        return None


def guardar_cache(host: str, puerto: int) -> None:
    try:
        ruta = ruta_cache()
        ruta.parent.mkdir(parents=True, exist_ok=True)
        ruta.write_text(json.dumps({"host": host, "puerto": puerto}), encoding="utf-8")
    except OSError:
        pass  # La caché solo acelera; si falla, se vuelve a buscar.


def es_servidor(host: str, puerto: int, timeout: float = 2.0) -> bool:
    """True si en host:puerto responde la API de Centro de Control IT."""
    try:
        with urllib.request.urlopen(f"http://{host}:{puerto}/api/health", timeout=timeout) as r:
            return 200 <= r.status < 300 and json.loads(r.read() or b"{}").get("status") == "ok"
    except Exception:
        return False


# --- Lado servidor ---------------------------------------------------------------


def iniciar_respondedor(
    puerto_http: int,
    host: str = "0.0.0.0",
    puerto: int | None = None,
) -> tuple[threading.Thread, threading.Event]:
    """Responde a las búsquedas de los clientes. Devuelve (hilo, evento_para_parar)."""
    parar = threading.Event()
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    sock.bind((host, puerto or PUERTO_DESCUBRIMIENTO))
    sock.settimeout(0.5)
    respuesta = f"{PREFIJO_RESPUESTA} {puerto_http} {socket.gethostname()}".encode()

    def bucle() -> None:
        with sock:
            while not parar.is_set():
                try:
                    datos, origen = sock.recvfrom(256)
                except socket.timeout:
                    continue
                except OSError:
                    break
                if datos.strip() == MENSAJE_BUSQUEDA:
                    try:
                        sock.sendto(respuesta, origen)
                    except OSError:
                        pass

    hilo = threading.Thread(target=bucle, name="descubrimiento", daemon=True)
    hilo.start()
    return hilo, parar


# --- Lado cliente ----------------------------------------------------------------


def direcciones_difusion() -> list[str]:
    """Difusión general + la de cada red local del equipo (asumiendo /24, lo habitual)."""
    destinos = ["255.255.255.255"]
    try:
        ips = socket.gethostbyname_ex(socket.gethostname())[2]
    except OSError:
        ips = []
    for ip in ips:
        if ip.startswith(("127.", "169.254.")):
            continue
        partes = ip.split(".")
        if len(partes) == 4:
            destinos.append(".".join(partes[:3] + ["255"]))
    return list(dict.fromkeys(destinos))


def descubrir_servidores(
    destinos: list[str] | None = None,
    puerto: int | None = None,
    espera: float = 2.0,
) -> list[tuple[str, int, str]]:
    """Envía la búsqueda y devuelve [(ip, puerto_http, nombre_equipo)] de quien responda."""
    encontrados: dict[str, tuple[str, int, str]] = {}
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
        sock.settimeout(0.3)
        for destino in destinos or direcciones_difusion():
            try:
                sock.sendto(MENSAJE_BUSQUEDA, (destino, puerto or PUERTO_DESCUBRIMIENTO))
            except OSError:
                continue
        limite = time.time() + espera
        while time.time() < limite:
            try:
                datos, (ip, _) = sock.recvfrom(256)
            except (socket.timeout, ConnectionResetError):
                # Windows avisa con "reset" si un destino no escucha: seguir esperando a otros.
                continue
            except OSError:
                break
            partes = datos.decode(errors="ignore").split()
            if len(partes) >= 2 and partes[0] == PREFIJO_RESPUESTA and partes[1].isdigit():
                nombre = partes[2] if len(partes) > 2 else ip
                encontrados[ip] = (ip, int(partes[1]), nombre)
    return list(encontrados.values())


def localizar_servidor(
    configurado: str,
    puerto: int,
    destinos: list[str] | None = None,
) -> tuple[str, int] | None:
    """Devuelve (host, puerto) del servidor o None. Guarda en caché lo que funcione."""
    candidatos: list[tuple[str, int]] = []
    cache = leer_cache()
    if cache:
        candidatos.append(cache)
    if configurado:
        candidatos.append((configurado, puerto))

    for host, p in dict.fromkeys(candidatos):
        if es_servidor(host, p):
            guardar_cache(host, p)
            return host, p

    for ip, p, _nombre in descubrir_servidores(destinos):
        if es_servidor(ip, p):
            guardar_cache(ip, p)
            return ip, p
    return None
