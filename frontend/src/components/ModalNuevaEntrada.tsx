import React, { useEffect, useState } from 'react';
import { Laptop, X } from 'lucide-react';
import type { EntradaTaller, Prioridad } from '../type/control-it';
import { TECNICOS_TALLER } from '../data/mockData';

export interface RegistroEdicion {
  tecnico: string;
  fecha: string;
}

export type EntradaConEdicion = EntradaTaller & {
  ultimaEdicion?: RegistroEdicion;
};

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEntrada: (nueva: EntradaTaller) => void;
  onUpdateEntrada: (actualizada: EntradaTaller) => void;
  entradaAEditar?: EntradaTaller | null;
}

const PRIORIDADES: Prioridad[] = ['Baja', 'Media', 'Alta', 'Urgente'];

export const ModalNuevaEntrada: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  onAddEntrada,
  onUpdateEntrada,
  entradaAEditar = null,
}) => {
  const [cliente, setCliente] = useState<string>('');
  const [dispositivo, setDispositivo] = useState<string>('');
  const [diagnostico, setDiagnostico] = useState<string>('');
  const [mantenimiento, setMantenimiento] = useState<string>('');
  const [empresa, setEmpresa] = useState<string>('MILLENIUM');
  const [prioridad, setPrioridad] = useState<Prioridad>('Media');
  const [tecnico, setTecnico] = useState<string>('');
  const [editadoPor, setEditadoPor] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;

    if (entradaAEditar) {
      const entradaConTraza = entradaAEditar as EntradaConEdicion;
      setCliente(entradaAEditar.cliente);
      setDispositivo(entradaAEditar.dispositivo);
      setDiagnostico(entradaAEditar.diagnostico ?? '');
      setMantenimiento(entradaAEditar.mantenimiento ?? '');
      setEmpresa(entradaAEditar.para);
      setPrioridad(entradaAEditar.prioridad);
      setTecnico(entradaAEditar.tecnicoAsignado ?? '');
      setEditadoPor(
        entradaConTraza.ultimaEdicion?.tecnico ??
          entradaAEditar.tecnicoAsignado ??
          TECNICOS_TALLER[0] ??
          ''
      );
    } else {
      setCliente('');
      setDispositivo('');
      setDiagnostico('');
      setMantenimiento('');
      setEmpresa('MILLENIUM');
      setPrioridad('Media');
      setTecnico('');
      setEditadoPor('');
    }
  }, [isOpen, entradaAEditar]);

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

  const esEdicion = Boolean(entradaAEditar);
  const entradaEditando = entradaAEditar as EntradaConEdicion | null;

  // Si un ticket antiguo tiene un técnico que no está en la lista fija, lo incluimos para no perderlo al editar
  const opcionesTecnicos =
    tecnico && !TECNICOS_TALLER.includes(tecnico)
      ? [tecnico, ...TECNICOS_TALLER]
      : TECNICOS_TALLER;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliente.trim() || !dispositivo.trim()) return;

    const tecnicoFinal = tecnico.trim() ? tecnico.trim() : null;
    const diagnosticoFinal = diagnostico.trim() || undefined;
    const mantenimientoFinal = mantenimiento.trim() || undefined;

    if (entradaAEditar) {
      const responsableEdicion =
        editadoPor.trim() || tecnicoFinal || TECNICOS_TALLER[0] || 'Soporte IT';

      const actualizada: EntradaConEdicion = {
        ...entradaAEditar,
        cliente: cliente.trim(),
        dispositivo: dispositivo.trim(),
        diagnostico: diagnosticoFinal,
        mantenimiento: mantenimientoFinal,
        para: empresa.trim() || 'MILLENIUM',
        prioridad,
        tecnicoAsignado: tecnicoFinal,
        ultimaEdicion: {
          tecnico: responsableEdicion,
          fecha: new Date().toLocaleString(),
        },
      };

      onUpdateEntrada(actualizada);
    } else {
      const nuevaEntrada: EntradaTaller = {
        id: `#${Math.floor(100000 + Math.random() * 900000)}`,
        para: empresa.trim() || 'MILLENIUM',
        fechaAlta: new Date().toLocaleDateString(),
        cliente: cliente.trim(),
        prioridad,
        dispositivo: dispositivo.trim(),
        diagnostico: diagnosticoFinal,
        mantenimiento: mantenimientoFinal,
        tecnicoAsignado: tecnicoFinal,
        estado: 'En proceso',
      };
      onAddEntrada(nuevaEntrada);
    }

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-entrada-titulo"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-md sm:items-center sm:p-4 dark:bg-slate-950/80"
    >
      <div className="glass animate-fade-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 pb-safe shadow-2xl sm:rounded-3xl sm:p-6 sm:pb-6">
        <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[var(--border-strong)] sm:hidden" />

        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/20 dark:text-sky-300 dark:ring-sky-400/30">
              <Laptop className="h-4 w-4" />
            </span>
            <h3 id="modal-entrada-titulo" className="truncate text-base font-bold text-ink sm:text-lg">
              {esEdicion ? `Editar Entrada ${entradaAEditar?.id}` : 'Registrar Nueva Entrada'}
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
                Cliente
              </label>
              <input
                type="text"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                placeholder="Ej. María García"
                autoFocus
                required
                className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Dispositivo / Equipo
              </label>
              <input
                type="text"
                value={dispositivo}
                onChange={(e) => setDispositivo(e.target.value)}
                placeholder="Ej. Torre HP / Portátil"
                required
                className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Falla / Diagnóstico técnico
            </label>
            <input
              type="text"
              value={diagnostico}
              onChange={(e) => setDiagnostico(e.target.value)}
              placeholder="Ej. Torre no enciende, posible fuente o HDD dañado"
              className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Intervención / Resolución
            </label>
            <input
              type="text"
              value={mantenimiento}
              onChange={(e) => setMantenimiento(e.target.value)}
              placeholder="Ej. Cambio de fuente de alimentación y limpieza interna"
              className="input-glass w-full rounded-xl px-3 py-2.5 text-sm"
            />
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

          <div className={`grid grid-cols-1 gap-3 sm:gap-4 ${esEdicion ? 'sm:grid-cols-2' : ''}`}>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Técnico Asignado
              </label>
              <select
                value={tecnico}
                onChange={(e) => setTecnico(e.target.value)}
                className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm"
              >
                <option value="">-- Sin asignar (pendiente de técnico) --</option>
                {opcionesTecnicos.map((nombre) => (
                  <option key={nombre} value={nombre}>
                    {nombre}
                  </option>
                ))}
              </select>
            </div>

            {esEdicion && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  Editado por
                </label>
                <select
                  value={editadoPor}
                  onChange={(e) => setEditadoPor(e.target.value)}
                  className="input-glass w-full cursor-pointer rounded-xl px-3 py-2.5 text-sm"
                >
                  {TECNICOS_TALLER.map((nombre) => (
                    <option key={nombre} value={nombre}>
                      {nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {esEdicion && entradaEditando?.ultimaEdicion && (
            <p className="panel-inset rounded-xl px-3 py-2 text-xs text-ink-muted">
              Última corrección:{' '}
              <span className="font-medium text-sky-700 dark:text-sky-300">
                {entradaEditando.ultimaEdicion.tecnico}
              </span>{' '}
              ({entradaEditando.ultimaEdicion.fecha})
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
              className="btn-primary w-full cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition sm:w-auto sm:py-2"
            >
              {esEdicion ? 'Guardar Cambios' : 'Guardar Entrada'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
