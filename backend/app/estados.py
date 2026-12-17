"""Estados de las entradas de taller.

Ciclo de vida:  SIN INICIAR (pendiente) -> EN PROCESO -> FINALIZADA

Los textos guardados son los que ya usa la interfaz ("Sin iniciar",
"En proceso", "Finalizada"). Cualquier variante equivalente que llegue
(por ejemplo "Completado", que guardaban versiones anteriores, o
"en_proceso" / "pendiente") se traduce al valor oficial antes de guardarla.
"""

from __future__ import annotations

import unicodedata

PENDIENTE = "Sin iniciar"
EN_PROCESO = "En proceso"
FINALIZADA = "Finalizada"

ESTADOS_VALIDOS = (PENDIENTE, EN_PROCESO, FINALIZADA)

# Variantes que significan inequívocamente "trabajo terminado".
SINONIMOS_FINALIZADA = {
    "finalizada", "finalizado", "completado", "completada", "completa", "completo",
    "solucionado", "solucionada", "resuelto", "resuelta", "terminado", "terminada",
    "cerrado", "cerrada", "hecho", "hecha",
}
SINONIMOS_EN_PROCESO = {"en proceso", "en_proceso", "enproceso", "en curso", "en reparacion"}
SINONIMOS_PENDIENTE = {"sin iniciar", "sin_iniciar", "pendiente", "nueva", "nuevo", "abierta", "abierto"}


def _clave(valor: str) -> str:
    sin_tildes = unicodedata.normalize("NFD", valor).encode("ascii", "ignore").decode()
    return " ".join(sin_tildes.strip().lower().split())


def normalizar_estado(valor: str | None) -> str | None:
    """Devuelve el estado oficial o None si el valor no se reconoce."""
    if valor is None:
        return None
    clave = _clave(valor)
    if clave in SINONIMOS_FINALIZADA:
        return FINALIZADA
    if clave in SINONIMOS_EN_PROCESO:
        return EN_PROCESO
    if clave in SINONIMOS_PENDIENTE:
        return PENDIENTE
    return None
