import React, { useEffect, useState } from 'react';
import { PhoneCall, X } from 'lucide-react';
import type { Prioridad } from '../type/control-it';
import type { LlamadaTaller } from '../hook/useLLamada';
import { TECNICOS_TALLER } from '../data/mockData';

interface ModalNuevaLlamadaProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLlamada: (nueva: LlamadaTaller) => void;
  onUpdateLlamada?: (actualizada: LlamadaTaller) => void;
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
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [empresa, setEmpresa] = useState('MILLENIUM');
  const [motivo, setMotivo] = useState('');
  const [prioridad, setPrioridad] = useState<Prioridad>('Media');
  const [tecnico, setTecnico] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (llamadaAEditar) {
      setCliente(llamadaAEditar.cliente);
      setTelefono(llamadaAEditar.telefono);
      setEmpresa(llamadaAEditar.empresa);
      setMotivo(llamadaAEditar.motivo);
      setPrioridad(llamadaAEditar.prioridad as Prioridad);
      setTecnico(llamadaAEditar.tecnicoAsignado ?? '');
    } else {
      setCliente('');
      setTelefono('');
      setEmpresa('MILLENIUM');
      setMotivo('');
      setPrioridad('Media');
      setTecnico('');
    }
  }, [isOpen, llamadaAEditar]);

  useEffect(() => {
    if (!isOpen) return;

    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const alPulsarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', alPulsarTecla);

    return () => {
      document.body.style.overflow = overflowPrevio;
      window.removeEventListener('keydown', alPulsarTecla);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const esEdicion = Boolean(llamadaAEditar);
  const opcionesTecnicos =
    tecnico && !TECNICOS_TALLER.includes(tecnico)
      ? [tecnico, ...TECNICOS_TALLER]
      : TECNICOS_TALLER;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliente.trim() || !motivo.trim()) return;

    const tecnicoFinal = tecnico.trim() ? tecnico.trim() : null;
    const telefonoFinal = telefono.trim() || 'Sin teléfono';
    const empresaFinal = empresa.trim() || 'MILLENIUM';

    if (llamadaAEditar && onUpdateLlamada) {
      onUpdateLlamada({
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
        id: `#LL-${Math.floor(1000 + Math.random() * 9000)}`,
        cliente: cliente.trim(),
        telefono: telefonoFinal,
        empresa: empresaFinal,
        motivo: motivo.trim(),
        prioridad,
        tecnicoAsignado: tecnicoFinal,
        estado: 'En proceso',
        fecha: new Date().toLocaleDateString(),
      };
      onAddLlamada(nuevaLlamada);
    }

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-llamada-titulo"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-md sm:items-center sm:p-4 dark:bg-slate-950/80"
    >
      <div className="glass animate-fade-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 pb-safe shadow-2xl sm:rounded-3xl sm:p-6 sm:pb-6">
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
                autoFocus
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
              className="btn-primary w-full cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition sm:w-auto sm:py-2"
            >
              {esEdicion ? 'Guardar Cambios' : 'Guardar Llamada'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
