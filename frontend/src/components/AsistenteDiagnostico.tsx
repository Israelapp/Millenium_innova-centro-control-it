import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ClipboardCopy,
  ExternalLink,
  Info,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  GUIAS_DIAGNOSTICO,
  buscarGuias,
  type GuiaDiagnostico,
  type Probabilidad,
} from '../data/guiasDiagnostico';
import { construirConsultaIA } from '../utils/anonimizar';
import type { EntradaTaller } from '../type/control-it';

// IAs web con plan gratuito. Se abren en el navegador; no hay API ni coste.
const IAS_WEB = [
  { nombre: 'Claude', url: 'https://claude.ai/new' },
  { nombre: 'ChatGPT', url: 'https://chatgpt.com/' },
  { nombre: 'Gemini', url: 'https://gemini.google.com/app' },
] as const;

const ESTILO_PROBABILIDAD: Record<Probabilidad, string> = {
  Alta: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  Media: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  Baja: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
};

/** Copia al portapapeles también en http:// (red local), donde navigator.clipboard no existe. */
async function copiarTexto(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch {
    /* se intenta el método clásico */
  }
  const area = document.createElement('textarea');
  area.value = texto;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok: boolean;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

interface Props {
  entradas: EntradaTaller[];
}

export function AsistenteDiagnostico({ entradas }: Props) {
  const [descripcion, setDescripcion] = useState('');
  const [equipo, setEquipo] = useState('');
  const [guiaManual, setGuiaManual] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<'ok' | 'error' | null>(null);

  const resultados = useMemo(() => buscarGuias(descripcion), [descripcion]);
  const guiaActiva: GuiaDiagnostico | undefined =
    GUIAS_DIAGNOSTICO.find((g) => g.id === guiaManual) ?? resultados[0]?.guia;

  const consulta = useMemo(
    () => (descripcion.trim() ? construirConsultaIA(descripcion, equipo) : ''),
    [descripcion, equipo],
  );

  const entradasConFalla = entradas.filter((e) => e.diagnostico?.trim());

  function cargarEntrada(id: string) {
    const entrada = entradas.find((e) => e.id === id);
    if (!entrada) return;
    // Solo la avería y el equipo: nunca cliente ni teléfono.
    setEquipo(entrada.dispositivo ?? '');
    setDescripcion(entrada.diagnostico ?? '');
    setGuiaManual(null);
  }

  async function copiarConsulta() {
    const ok = await copiarTexto(consulta);
    setCopiado(ok ? 'ok' : 'error');
    window.setTimeout(() => setCopiado(null), 4000);
  }

  return (
    <section aria-labelledby="titulo-asistente" className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="titulo-asistente" className="text-gradient text-lg font-bold sm:text-xl">
            Asistente IA – Diagnóstico y soluciones
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Describe la avería y se muestran guías de diagnóstico. Gratuito y sin conexión a servicios de pago.
          </p>
        </div>
      </header>

      {/* Entrada de la avería */}
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink-soft">Describe la avería</span>
            <textarea
              value={descripcion}
              onChange={(e) => {
                setDescripcion(e.target.value);
                setGuiaManual(null);
              }}
              rows={3}
              placeholder="Ej. La impresora de recepción no imprime y los trabajos se quedan en la cola"
              className="input-glass w-full resize-y rounded-xl px-3.5 py-2.5 text-sm"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink-soft">
                Equipo / sistema (opcional)
              </span>
              <input
                value={equipo}
                onChange={(e) => setEquipo(e.target.value)}
                placeholder="Ej. HP LaserJet M404, Windows 11"
                className="input-glass w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </label>
            {entradasConFalla.length > 0 && (
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink-soft">
                  O cargar la avería de una entrada
                </span>
                <select
                  defaultValue=""
                  onChange={(e) => cargarEntrada(e.target.value)}
                  className="input-glass w-full cursor-pointer rounded-xl px-3.5 py-2.5 text-sm"
                >
                  <option value="" disabled>
                    Elegir entrada…
                  </option>
                  {entradasConFalla.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.dispositivo} — {e.diagnostico!.slice(0, 50)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Selector de guías */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Guías disponibles">
        {GUIAS_DIAGNOSTICO.map((g) => {
          const activa = guiaActiva?.id === g.id;
          const sugerida = resultados.some((r) => r.guia.id === g.id);
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setGuiaManual(g.id)}
              aria-pressed={activa}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                activa
                  ? 'btn-primary text-white'
                  : sugerida
                    ? 'panel-inset text-[var(--ink)] ring-1 ring-sky-500/50'
                    : 'panel-inset text-ink-muted hover:text-[var(--ink)]'
              }`}
            >
              {g.tipo}
            </button>
          );
        })}
      </div>

      {descripcion.trim() && resultados.length === 0 && !guiaManual && (
        <div className="panel-inset flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
          <span>
            No hay una guía que encaje con esta descripción. Elige una categoría arriba o usa
            «Consultar IA web» más abajo. No se ha encontrado documentación fiable específica para este caso.
          </span>
        </div>
      )}

      {guiaActiva && <FichaGuia guia={guiaActiva} />}

      {!guiaActiva && !descripcion.trim() && (
        <div className="panel-inset flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm text-ink-soft">
          <Search className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
          <span>Escribe la avería o elige una categoría para ver la guía de diagnóstico.</span>
        </div>
      )}

      {/* Consultar IA web (gratis, el técnico la abre en su navegador) */}
      <div className="glass-soft rounded-2xl p-4">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-500" />
          <h3 className="text-sm font-bold text-[var(--ink)]">Consultar IA web</h3>
        </div>
        <p className="mb-3 text-xs text-ink-muted">
          Copia una consulta preparada y ábrela en una IA gratuita. Antes de copiarla se quitan
          automáticamente correos, teléfonos, DNI, tarjetas, IBAN, contraseñas e IPs públicas.
          La respuesta de la IA es orientativa: compruébala antes de aplicarla.
        </p>

        {consulta ? (
          <>
            <pre className="panel-inset mb-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl p-3 text-xs text-ink-soft">
              {consulta}
            </pre>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copiarConsulta}
                className="btn-primary inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white"
              >
                {copiado === 'ok' ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
                {copiado === 'ok' ? 'Consulta copiada' : '1. Copiar consulta'}
              </button>
              <span className="text-xs text-ink-faint">2. Abrir y pegar (Ctrl+V):</span>
              {IAS_WEB.map((ia) => (
                <a
                  key={ia.nombre}
                  href={ia.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-btn inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold"
                >
                  {ia.nombre}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
            {copiado === 'error' && (
              <p role="alert" className="mt-2 text-xs text-rose-600 dark:text-rose-300">
                No se pudo copiar automáticamente: selecciona el texto del recuadro y pulsa Ctrl+C.
              </p>
            )}
          </>
        ) : (
          <p className="text-xs text-ink-faint">Escribe primero la avería para preparar la consulta.</p>
        )}
      </div>
    </section>
  );
}

function FichaGuia({ guia }: { guia: GuiaDiagnostico }) {
  return (
    <article className="panel-inset space-y-4 rounded-2xl p-4 sm:p-5" aria-label={guia.titulo}>
      <header>
        <h3 className="text-base font-bold text-[var(--ink)]">{guia.titulo}</h3>
        <dl className="mt-2 grid gap-1 text-xs text-ink-muted sm:grid-cols-2">
          <div>
            <dt className="inline font-semibold text-ink-soft">Tipo de incidencia: </dt>
            <dd className="inline">{guia.tipo}</dd>
          </div>
          <div>
            <dt className="inline font-semibold text-ink-soft">Afecta a: </dt>
            <dd className="inline">{guia.afecta}</dd>
          </div>
        </dl>
      </header>

      <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Son causas <strong>probables</strong>, no un diagnóstico confirmado. Confírmalas con las comprobaciones.
        </span>
      </div>

      <Bloque titulo="Causas probables" icono={<Search className="h-4 w-4" />}>
        <ul className="space-y-1.5">
          {guia.causas.map((c) => (
            <li key={c.texto} className="flex items-start gap-2 text-sm text-ink-soft">
              <span
                className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${ESTILO_PROBABILIDAD[c.probabilidad]}`}
              >
                {c.probabilidad}
              </span>
              <span>{c.texto}</span>
            </li>
          ))}
        </ul>
      </Bloque>

      <Bloque titulo="Comprobaciones" icono={<Check className="h-4 w-4" />}>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-soft">
          {guia.comprobaciones.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ol>
      </Bloque>

      <Bloque titulo="Soluciones paso a paso" icono={<Wrench className="h-4 w-4" />}>
        <div className="grid gap-3 md:grid-cols-2">
          {guia.soluciones.map((s) => (
            <div key={s.titulo} className="glass-soft rounded-xl p-3">
              <p className="mb-1.5 text-sm font-semibold text-[var(--ink)]">{s.titulo}</p>
              <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-soft">
                {s.pasos.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Bloque>

      <Bloque titulo="Preguntar al usuario" icono={<Info className="h-4 w-4" />}>
        <ul className="list-disc space-y-1 pl-5 text-sm text-ink-soft">
          {guia.preguntas.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Bloque>

      <Bloque titulo="Cuándo escalar" icono={<ShieldCheck className="h-4 w-4" />}>
        <p className="text-sm text-ink-soft">{guia.escalar}</p>
      </Bloque>

      <Bloque titulo="Documentación oficial" icono={<BookOpen className="h-4 w-4" />}>
        <ul className="space-y-2">
          {guia.documentacion.map((d) => (
            <li key={d.url} className="text-sm">
              <a
                href={d.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:underline dark:text-sky-400"
              >
                {d.titulo}
                <ExternalLink className="h-3 w-3" />
              </a>
              <span className="text-ink-faint"> · {d.fuente}</span>
              <p className="text-xs text-ink-muted">{d.utilidad}</p>
            </li>
          ))}
        </ul>
      </Bloque>
    </article>
  );
}

function Bloque({
  titulo,
  icono,
  children,
}: {
  titulo: string;
  icono: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-sky-600 dark:text-sky-400">
        {icono}
        {titulo}
      </h4>
      {children}
    </section>
  );
}
