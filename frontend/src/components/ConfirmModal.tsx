/**
 * Modal de confirmación reutilizable acorde al sistema de diseño Google Stitch (FramonPadel).
 * Se utiliza antes de ejecutar tanto la creación como la cancelación de reservas.
 */
import { useEffect } from 'react';

export interface ConfirmModalProps {
  abierto: boolean;
  variante: 'reservar' | 'cancelar';
  titulo: string;
  descripcion: string;
  fechaTexto: string;
  horaTexto: string;
  textoConfirmar: string;
  cargando?: boolean;
  onConfirmar: () => void;
  onCerrar: () => void;
}

export function ConfirmModal({
  abierto,
  variante,
  titulo,
  descripcion,
  fechaTexto,
  horaTexto,
  textoConfirmar,
  cargando = false,
  onConfirmar,
  onCerrar,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!abierto) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !cargando) {
        onCerrar();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [abierto, cargando, onCerrar]);

  if (!abierto) {
    return null;
  }

  const esCancelar = variante === 'cancelar';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-brand-espresso/50 backdrop-blur-sm"
      onClick={() => {
        if (!cargando) onCerrar();
      }}
    >
      <div
        className="modal-panel-enter w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera con icono */}
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-sm ${
              esCancelar
                ? 'bg-light-error/10 text-light-error border border-light-error/30'
                : 'bg-brand-gold text-brand-espresso'
            }`}
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              {esCancelar ? 'event_busy' : 'event_available'}
            </span>
          </div>

          <h2
            id="confirm-modal-title"
            className="font-headline text-headline-md text-light-on-surface tracking-tight"
          >
            {titulo}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {descripcion}
          </p>
        </div>

        {/* Resumen del turno */}
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Pista
            </span>
            <span className="font-label text-label-md text-light-on-surface">
              Pista única · Cabeza de Framontanos
            </span>
          </div>
          <div className="border-t border-light-outline-variant/60" />
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Fecha
            </span>
            <span className="font-label text-label-md text-light-on-surface">
              {fechaTexto}
            </span>
          </div>
          <div className="border-t border-light-outline-variant/60" />
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Horario
            </span>
            <span className="inline-flex items-center rounded-full bg-light-surface-container px-gutter-md py-gutter-xs font-mono text-body-sm text-light-on-secondary-container tabular-nums">
              {horaTexto}
            </span>
          </div>
        </div>

        {/* Acciones del modal */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-gutter-sm">
          <button
            type="button"
            disabled={cargando}
            onClick={onCerrar}
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change disabled:opacity-50 cursor-pointer"
          >
            Volver
          </button>

          <button
            type="button"
            disabled={cargando}
            onClick={onConfirmar}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs rounded-full px-gutter-xl py-gutter-sm font-label text-label-lg shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] transition-all duration-state-change ease-state-change disabled:opacity-50 cursor-pointer ${
              esCancelar
                ? 'bg-light-error text-light-on-error hover:opacity-90 focus-visible:ring-light-error'
                : 'bg-brand-gold text-brand-espresso hover:bg-brand-amber focus-visible:ring-light-primary'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {cargando ? 'hourglass_top' : esCancelar ? 'close' : 'check'}
            </span>
            <span>{cargando ? 'Procesando...' : textoConfirmar}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
