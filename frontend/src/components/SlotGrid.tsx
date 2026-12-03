/**
 * Cuadrícula interactiva de tramos horarios de la pista.
 * Renderiza cada bloque con un estilo distinto según su estado:
 * - Disponible (verde): permite reservar en un clic si hay sesión iniciada.
 * - Tu reserva (azul): permite cancelar directamente la propia reserva.
 * - Ocupada (rojo): bloqueada, indica el nombre del vecino que la reservó.
 * - Pasada (gris): tramo horario ya transcurrido, no reservable.
 */
import { CheckCircle2, Clock, Lock, Trash2 } from 'lucide-react';
import { SlotDisponibilidad } from '../types';

interface SlotGridProps {
  tramos: SlotDisponibilidad[];
  duracionMinutos: number;
  autenticado: boolean;
  cargando: boolean;
  procesandoHora: string | null;
  onReservar: (hora: string) => void;
  onCancelar: (reservaId: number, hora: string) => void;
}

export function SlotGrid({
  tramos,
  duracionMinutos,
  autenticado,
  cargando,
  procesandoHora,
  onReservar,
  onCancelar,
}: SlotGridProps) {
  // Esqueleto de carga mientras llegan los datos desde la API
  if (cargando) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      {/* Cabecera y leyenda de colores */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Tramos horarios ({duracionMinutos} min)
          </h2>
          <p className="text-xs text-slate-500">
            {autenticado
              ? 'Pulsa en un tramo libre para reservar al instante.'
              : 'Inicia sesión con Google arriba para reservar un tramo libre.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Disponible
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
            Tu reserva
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            Ocupada
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            Pasada
          </span>
        </div>
      </div>

      {/* Tarjetas de tramos horarios */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tramos.map((tramo) => {
          const enProceso = procesandoHora === tramo.hora;

          // Caso 1: Tramo reservado por el propio usuario -> opción de cancelar
          if (tramo.esMia && tramo.reservaId !== null) {
            return (
              <div
                key={tramo.hora}
                className="flex flex-col justify-between rounded-2xl border border-sky-200 bg-sky-50/70 p-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-lg font-bold text-slate-900">
                      {tramo.hora} – {tramo.horaFin}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Tu reserva
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={enProceso}
                  onClick={() => onCancelar(tramo.reservaId!, tramo.hora)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  {enProceso ? 'Cancelando...' : 'Cancelar reserva'}
                </button>
              </div>
            );
          }

          // Caso 2: Tramo ocupado por otro vecino
          if (tramo.estado === 'ocupada') {
            return (
              <div
                key={tramo.hora}
                className="flex flex-col justify-between rounded-2xl border border-rose-100 bg-rose-50/50 p-4"
              >
                <div>
                  <p className="text-lg font-bold text-slate-700">
                    {tramo.hora} – {tramo.horaFin}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                    <Lock className="h-3.5 w-3.5" />
                    Ocupada
                  </span>
                </div>
                <p className="mt-4 text-xs text-slate-500">
                  Reservada por {tramo.reservadoPor || 'un vecino'}
                </p>
              </div>
            );
          }

          // Caso 3: Tramo cuya hora de inicio ya pasó
          if (tramo.estado === 'pasada') {
            return (
              <div
                key={tramo.hora}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 opacity-60"
              >
                <div>
                  <p className="text-lg font-bold text-slate-500">
                    {tramo.hora} – {tramo.horaFin}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    <Clock className="h-3.5 w-3.5" />
                    Hora pasada
                  </span>
                </div>
                <p className="mt-4 text-xs text-slate-400">No disponible</p>
              </div>
            );
          }

          // Caso 4: Tramo disponible para reservar
          return (
            <div
              key={tramo.hora}
              className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-white p-4 transition hover:border-emerald-400 hover:shadow-md"
            >
              <div>
                <p className="text-lg font-bold text-slate-900">
                  {tramo.hora} – {tramo.horaFin}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  Disponible
                </span>
              </div>

              <button
                type="button"
                disabled={!autenticado || enProceso}
                onClick={() => onReservar(tramo.hora)}
                className="mt-4 w-full rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
              >
                {enProceso
                  ? 'Reservando...'
                  : autenticado
                    ? 'Reservar pista'
                    : 'Inicia sesión para reservar'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
