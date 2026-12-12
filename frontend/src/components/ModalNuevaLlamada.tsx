import React, { useState } from 'react';
import { Loader2, PhoneCall, X } from 'lucide-react';
import type { Prioridad } from '../type/control-it';
import type { LlamadaTaller } from '../hook/useLLamada';
import { TECNICOS_TALLER } from '../data/mockData';
import { useDialogoAccesible } from '../hook/useDialogoAccesible';
import { generarId } from '../utils/generarId';

interface ModalNuevaLlamadaProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLlamada: (nueva: LlamadaTaller) => void | Promise<unknown>;
  onUpdateLlamada?: (actualizada: LlamadaTaller) => void | Promise<unknown>;
  llamadaAEditar?: LlamadaTaller | null;
}

const PRIORIDADES: Prioridad[] = ['Baja', 'Media', 'Alta', 'Urgente'];

export const ModalNuevaLlamada: React.FC<ModalNuevaLlamadaProps> = ({
  isOpen,
  onClose,
  onAddLlamada,
  onUpdateLlamada,
  llamadaAEditar = null,
}) => {
  if (!isOpen) return null;

  return (
    <ContenidoLlamada
      key={llamadaAEditar?.id ?? 'nueva'}
      onClose={onClose}
      onAddLlamada={onAddLlamada}
      onUpdateLlamada={onUpdateLlamada}
      llamadaAEditar={llamadaAEditar}
    />
  );
};

type ContenidoLlamadaProps = Omit<ModalNuevaLlamadaProps, 'isOpen'>;

const ContenidoLlamada: React.FC<ContenidoLlamadaProps> = ({
  onClose,
  onAddLlamada,
  onUpdateLlamada,
  llamadaAEditar = null,
}) => {
  const [cliente, setCliente] = useState(() => llamadaAEditar?.cliente ?? '');
  const [telefono, setTelefono] = useState(() => llamadaAEditar?.telefono ?? '');
  const [empresa, setEmpresa] = useState(() => llamadaAEditar?.empresa ?? 'MILLENIUM');
  const [motivo, setMotivo] = useState(() => llamadaAEditar?.motivo ?? '');
  const [prioridad, setPrioridad] = useState<Prioridad>(
    () => (llamadaAEditar?.prioridad as Prioridad) ?? 'Media'
  );
  const [tecnico, setTecnico] = useState(() => llamadaAEditar?.tecnicoAsignado ?? '');
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

  const panelRef = useDialogoAccesible(true, onClose);

  const esEdicion = Boolean(llamadaAEditar);
  const opcionesTecnicos =
    tecnico && !TECNICOS_TALLER.includes(tecnico)
      ? [tecnico, ...TECNICOS_TALLER]
      : TECNICOS_TALLER;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    if (!cliente.trim() || !motivo.trim()) return;

    setEnviando(true);
    setErrorEnvio(null);

    const tecnicoFinal = tecnico.trim() ? tecnico.trim() : null;
    const telefonoFinal = telefono.trim() || 'Sin teléfono';
    const empresaFinal = empresa.trim() || 'MILLENIUM';

    try {
      if (llamadaAEditar && onUpdateLlamada) {
        await onUpdateLlamada({
          ...llamadaAEditar,
          cliente: cliente.trim(),
          telefono: telefonoFinal,
          empresa: empresaFinal,
          motivo: motivo.trim(),
          prioridad,
          tecnicoAsignado: tecnicoFinal,
        });
      } else {
        const nuevaLlamada: LlamadaTaller = {
          id: generarId('LL'),
          cliente: cliente.trim(),
          telefono: telefonoFinal,
          empresa: empresaFinal,
          motivo: motivo.trim(),
          prioridad,
          tecnicoAsignado: tecnicoFinal,
          estado: 'En proceso',
          fecha: new Date().toLocaleDateString(),
        };
        await onAddLlamada(nuevaLlamada);
      }

      onClose();
    } catch (err) {
      setErrorEnvio(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar la llamada. Inténtalo de nuevo.'
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-llamada-titulo"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-md sm:items-center sm:p-4 dark:bg-slate-950/80"
    >
      <div
        ref={panelRef}
        className="glass animate-fade-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 pb-safe shadow-2xl sm:rounded-3xl sm:p-6 sm:pb-6"
      >
        <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[var(--border-strong)] sm:hidden" />

        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-500/10 text-indigo-700 ring-1 ring-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-400/30">
              <PhoneCall className="h-4 w-4" />
            </span>
            <h3 id="modal-llamada-titulo" className="truncate text-base font-bold text-ink sm:text-lg">
              {esEdicion ? `Editar Llamada ${llamadaAEditar?.id}` : 'Registrar Llamada Entrante'}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="icon-btn shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Cliente / Contacto *
              </label>
              <input
                type="text"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                placeholder="Ej. Ana López"
                required
                className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Teléfono
              </label>
              <input
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Ej. 612 345 678"
                className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Empresa / Sede
              </label>
              <input
                type="text"
                value={empresa}
                onChange={(e) => setEmpresa(e.target.value)}
                className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Prioridad
              </label>
              <select
                value={prioridad}
                onChange={(e) => setPrioridad(e.target.value as Prioridad)}
                className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm"
              >
                {PRIORIDADES.map((nivel) => (
                  <option key={nivel} value={nivel}>
                    {nivel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Técnico Asignado
            </label>
            <select
              value={tecnico}
              onChange={(e) => setTecnico(e.target.value)}
              className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="">-- Sin asignar --</option>
              {opcionesTecnicos.map((nombre) => (
                <option key={nombre} value={nombre}>
                  {nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Motivo de la llamada *
            </label>
            <textarea
              rows={3}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej. Sin acceso a correo, piden devolver llamada o traer equipo..."
              required
              className="input-glass w-full resize-none rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          {errorEnvio && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-200"
            >
              {errorEnvio}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2 pt-1 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="action-btn w-full justify-center px-4 py-2.5 text-sm sm:w-auto sm:py-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition sm:w-auto sm:py-2"
            >
              {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
              {enviando
                ? 'Guardando...'
                : esEdicion
                  ? 'Guardar Cambios'
                  : 'Guardar Llamada'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
