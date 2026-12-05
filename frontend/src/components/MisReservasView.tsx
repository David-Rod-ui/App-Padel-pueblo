/**
 * Vista "Mis Reservas" — Diseño Google Stitch (FramonPadel).
 * Conectada en tiempo real a:
 *   - GET /api/reservas/mis-reservas
 *   - DELETE /api/reservas/:id (previa confirmación en modal personalizado)
 */
import { useState } from 'react';
import { ReservaUsuario } from '../types';
import { ConfirmModal } from './ConfirmModal';

interface MisReservasViewProps {
  reservas: ReservaUsuario[];
  cargando: boolean;
  cancelandoId: number | null;
  feedback: { tipo: 'ok' | 'error'; texto: string } | null;
  onCancelarReserva: (reservaId: number) => Promise<void>;
  onIrAlCalendario: () => void;
}

function formatearFechaConComa(fechaIso: string): string {
  const [y, m, d] = fechaIso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const texto = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function MisReservasView({
  reservas,
  cargando,
  cancelandoId,
  feedback,
  onCancelarReserva,
  onIrAlCalendario,
}: MisReservasViewProps) {
  const [reservaPorCancelar, setReservaPorCancelar] =
    useState<ReservaUsuario | null>(null);

  const handleConfirmarCancelacion = async () => {
    if (!reservaPorCancelar) return;
    await onCancelarReserva(reservaPorCancelar.id);
    setReservaPorCancelar(null);
  };

  return (
    <>
      <section
        aria-label="Mis Reservas"
        className="flex-1 w-full rounded-xl bg-light-surface-container-lowest shadow-2xl border border-light-outline-variant p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg"
      >
        {/* Cabecera del panel */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface tracking-tight">
              Mis Reservas
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Pulsa la X para cancelar cualquiera de tus reservas activas
            </p>
          </div>

          <button
            type="button"
            onClick={onIrAlCalendario}
            className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-gold px-gutter-lg py-gutter-sm text-brand-espresso shadow-sm hover:bg-brand-amber focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              calendar_month
            </span>
            <span className="font-label text-label-md">Ir al calendario</span>
          </button>
        </div>

        {feedback && (
          <div
            role="status"
            className={`rounded-lg border px-gutter-md py-gutter-sm text-center font-label text-label-md ${
              feedback.tipo === 'ok'
                ? 'bg-light-surface-container border-brand-amber text-light-on-secondary-container'
                : 'bg-light-error/10 border-light-error/40 text-light-error'
            }`}
          >
            {feedback.texto}
          </div>
        )}

        {/* Listado de reservas */}
        {cargando ? (
          <div className="flex flex-col gap-gutter-md flex-1">
            <div className="h-24 animate-pulse rounded-xl bg-light-surface-container-low border border-light-outline-variant" />
            <div className="h-24 animate-pulse rounded-xl bg-light-surface-container-low border border-light-outline-variant" />
          </div>
        ) : reservas.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center gap-gutter-md py-section">
            <div className="w-16 h-16 rounded-full bg-light-surface-container flex items-center justify-center text-light-primary">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                event_busy
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-headline text-title-lg text-light-on-surface">
                No tienes reservas activas
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Vuelve al calendario para reservar una nueva hora en la pista.
              </p>
            </div>
            <button
              type="button"
              onClick={onIrAlCalendario}
              className="inline-flex items-center gap-gutter-sm rounded-full bg-brand-gold px-gutter-xl py-gutter-md text-brand-espresso shadow-md hover:bg-brand-amber transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">Reservar hora</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md flex-1">
            {reservas.map((reserva) => {
              const fechaBonita = formatearFechaConComa(reserva.fecha);
              const rangoHora = reserva.horaFin
                ? `${reserva.hora} - ${reserva.horaFin}`
                : reserva.hora;

              return (
                <article
                  key={reserva.id}
                  className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md sm:p-gutter-lg flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div className="hidden sm:flex w-12 h-12 rounded-xl bg-brand-gold text-brand-espresso items-center justify-center shrink-0 shadow-sm">
                      <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                        sports_tennis
                      </span>
                    </div>
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <span className="font-headline text-title-lg text-light-on-surface">
                          {fechaBonita}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-light-surface-container px-gutter-md py-gutter-xs font-mono text-body-sm text-light-on-secondary-container tabular-nums">
                          {rangoHora}
                        </span>
                      </div>
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Pista única · Cabeza de Framontanos
                      </span>
                    </div>
                  </div>

                  {/* Partido pasado -> Check verde "¡Buen partido!" | Activa -> Abre modal de confirmación */}
                  {reserva.esPasada ? (
                    <div className="flex flex-col items-center gap-gutter-xs shrink-0">
                      <div
                        aria-label="Reserva completada"
                        className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-success-container border-2 border-success text-success shadow-sm"
                      >
                        <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                          check
                        </span>
                      </div>
                      <span className="font-label text-label-md text-success">
                        ¡Buen partido!
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={cancelandoId === reserva.id}
                      onClick={() => setReservaPorCancelar(reserva)}
                      aria-label={`Cancelar reserva del ${fechaBonita} de ${rangoHora}`}
                      className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-error shadow-sm hover:bg-light-error hover:text-light-on-error hover:border-light-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error active:scale-95 transition-all duration-state-change ease-state-change shrink-0 disabled:opacity-50 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                        {cancelandoId === reserva.id ? 'hourglass_top' : 'close'}
                      </span>
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal de confirmación al cancelar desde Mis Reservas */}
      <ConfirmModal
        abierto={reservaPorCancelar !== null}
        variante="cancelar"
        titulo="¿Cancelar esta reserva?"
        descripcion="Al cancelar, el tramo horario volverá a quedar disponible para otros vecinos."
        fechaTexto={
          reservaPorCancelar
            ? formatearFechaConComa(reservaPorCancelar.fecha)
            : ''
        }
        horaTexto={
          reservaPorCancelar
            ? reservaPorCancelar.horaFin
              ? `${reservaPorCancelar.hora} - ${reservaPorCancelar.horaFin}`
              : reservaPorCancelar.hora
            : ''
        }
        textoConfirmar="Sí, cancelar reserva"
        cargando={
          reservaPorCancelar !== null && cancelandoId === reservaPorCancelar.id
        }
        onConfirmar={() => void handleConfirmarCancelacion()}
        onCerrar={() => setReservaPorCancelar(null)}
      />
    </>
  );
}
