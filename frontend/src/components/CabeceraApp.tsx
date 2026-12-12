import { FileSpreadsheet, FileText, PhoneCall, Plus, RotateCcw, ShoppingCart } from 'lucide-react';
import { BotonConfirmar } from './BotonConfirmar';
import { SelectorTema } from './SelectorTema';
import type { Tema } from '../hook/useTema';

interface CabeceraAppProps {
  totalFiltrados: number;
  tema: Tema;
  onCambiarTema: (tema: Tema) => void;
  onExportarWord: () => void;
  onExportarPDF: () => void;
  onRecargarDatos: () => void;
  onAbrirNuevaLlamada: () => void;
  onAbrirNuevaEntrada: () => void;
  onAbrirNuevoPedido: () => void;
}

export function CabeceraApp({
  totalFiltrados,
  tema,
  onCambiarTema,
  onExportarWord,
  onExportarPDF,
  onRecargarDatos,
  onAbrirNuevaLlamada,
  onAbrirNuevaEntrada,
  onAbrirNuevoPedido,
}: CabeceraAppProps) {
  return (
    <header className="glass relative mb-5 overflow-hidden rounded-3xl p-4 sm:mb-6 sm:p-6">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px"
        style={{
          backgroundImage:
            'linear-gradient(90deg, transparent, rgba(14,165,233,0.75), rgba(129,140,248,0.65), transparent)',
        }}
      />

      <div className="min-w-0">
        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-400">
            Millenium Innova · DNT Soluciones Informáticas
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-500 dark:bg-emerald-400" />
            En línea
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:hidden">
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-500" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-300">
            En línea
          </span>
          <span className="text-[10px] text-ink-faint">·</span>
          <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
            Millenium · DNT
          </span>
        </div>

        <h1 className="text-gradient mt-1 text-[1.45rem] font-bold leading-tight tracking-tight sm:mt-1.5 sm:text-3xl">
          Centro de Control y Gestión IT
        </h1>
        <p className="mt-1 text-[13px] text-ink-muted sm:text-sm">
          Informática y Telecomunicaciones · Soporte Técnico
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 sm:mt-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip hidden sm:inline-flex">
            <span className="text-ink-faint">Vista</span>
            <span className="font-mono text-sm font-bold text-ink">{totalFiltrados}</span>
          </span>

          <button
            type="button"
            onClick={onExportarWord}
            disabled={totalFiltrados === 0}
            title="Exportar vista actual a Word (.docx)"
            aria-label="Exportar a Word"
            className="action-btn disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FileText className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span className="hidden sm:inline">Word</span>
          </button>

          <button
            type="button"
            onClick={onExportarPDF}
            disabled={totalFiltrados === 0}
            title="Exportar vista actual a PDF"
            aria-label="Exportar a PDF"
            className="action-btn disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FileSpreadsheet className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            <span className="hidden sm:inline">PDF</span>
          </button>

          <BotonConfirmar
            onConfirmar={onRecargarDatos}
            textoConfirmar="¿Recargar?"
            title="Volver a cargar los datos desde el servidor"
            className="action-btn"
            claseConfirmar="rounded-xl bg-sky-500 px-3.5 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/25"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Recargar</span>
          </BotonConfirmar>

          <SelectorTema tema={tema} onCambiar={onCambiarTema} className="ml-auto sm:ml-0" />
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={onAbrirNuevaLlamada}
            className="btn-accent flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 sm:min-h-0 sm:px-4 sm:py-2"
          >
            <PhoneCall className="h-4 w-4 shrink-0" />
            <span className="min-w-0 truncate">
              <span className="sm:hidden">Llamada</span>
              <span className="hidden sm:inline">Nueva Llamada</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onAbrirNuevaEntrada}
            className="btn-primary flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 sm:min-h-0 sm:px-4 sm:py-2"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className="min-w-0 truncate">
              <span className="sm:hidden">Entrada</span>
              <span className="hidden sm:inline">Nueva Entrada</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onAbrirNuevoPedido}
            className="btn-success flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 sm:min-h-0 sm:px-4 sm:py-2"
          >
            <ShoppingCart className="h-4 w-4 shrink-0" />
            <span className="min-w-0 truncate">
              <span className="sm:hidden">Pedido</span>
              <span className="hidden sm:inline">Nuevo Pedido</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
