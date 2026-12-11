import { useCallback, useEffect, useState } from 'react';

export type Tema = 'claro' | 'oscuro' | 'sistema';
export type TemaResuelto = 'claro' | 'oscuro';

const CLAVE_TEMA = 'cci-tema';

function esTema(valor: unknown): valor is Tema {
  return valor === 'claro' || valor === 'oscuro' || valor === 'sistema';
}

function leerTemaGuardado(): Tema {
  try {
    const guardado = window.localStorage.getItem(CLAVE_TEMA);
    return esTema(guardado) ? guardado : 'sistema';
  } catch {
    return 'sistema';
  }
}

function temaDelSistema(): TemaResuelto {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
}

function resolverTema(tema: Tema): TemaResuelto {
  return tema === 'sistema' ? temaDelSistema() : tema;
}

function aplicarTema(resuelto: TemaResuelto) {
  document.documentElement.classList.toggle('dark', resuelto === 'oscuro');
  document.documentElement.style.colorScheme = resuelto === 'oscuro' ? 'dark' : 'light';
}

export function useTema() {
  const [tema, setTemaState] = useState<Tema>(leerTemaGuardado);
  const [resuelto, setResuelto] = useState<TemaResuelto>(() => resolverTema(leerTemaGuardado()));

  useEffect(() => {
    const siguiente = resolverTema(tema);
    setResuelto(siguiente);
    aplicarTema(siguiente);
  }, [tema]);

  useEffect(() => {
    if (tema !== 'sistema') return;

    const consulta = window.matchMedia('(prefers-color-scheme: dark)');
    const alCambiar = () => {
      const siguiente: TemaResuelto = consulta.matches ? 'oscuro' : 'claro';
      setResuelto(siguiente);
      aplicarTema(siguiente);
    };

    consulta.addEventListener('change', alCambiar);
    return () => consulta.removeEventListener('change', alCambiar);
  }, [tema]);

  useEffect(() => {
    const alCambiarAlmacen = (evento: StorageEvent) => {
      if (evento.key === CLAVE_TEMA && esTema(evento.newValue)) {
        setTemaState(evento.newValue);
      }
    };

    window.addEventListener('storage', alCambiarAlmacen);
    return () => window.removeEventListener('storage', alCambiarAlmacen);
  }, []);

  const setTema = useCallback((nuevo: Tema) => {
    try {
      window.localStorage.setItem(CLAVE_TEMA, nuevo);
    } catch {
      /* almacenamiento no disponible */
    }
    setTemaState(nuevo);
  }, []);

  return { tema, resuelto, setTema };
}
