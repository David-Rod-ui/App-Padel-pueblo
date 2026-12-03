/**
 * Vista "Mis reservas" del usuario autenticado.
 * Separa las reservas futuras (con botón para cancelar) del historial de reservas pasadas.
 */
import { CalendarClock, Trash2 } from 'lucide-react';
import { ReservaUsuario } from '../types';

interface MyBookingsProps {
  reservas: ReservaUsuario[];
  cargando: boolean;
  cancelandoId: number | null;
  onCancelar: (reservaId: number) => void;
}

/**
 * Convierte "YYYY-MM-DD" a un formato legible en español (ej. "domingo, 29 de noviembre").
 */
function formatearFechaBonita(fechaIso: string): string {
  const [y, m, d] = fechaIso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

export function MyBookings({
  reservas,
  cargando,
  cancelandoId,
  onCancelar,
}: MyBookingsProps) {
  // Dividimos las reservas en activas/próximas y pasadas
  const proximas = reservas.filter((r) => !r.esPasada);
  const pasadas = reservas.filter((r) => r.esPasada);

  if (cargando) {
    return (
      <div className="space-y-3">
        <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Bloque de reservas próximas */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-emerald-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Próximas reservas ({proximas.length})
          </h2>
        </div>

        {proximas.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
            No tienes reservas próximas. Selecciona una fecha y elige un tramo
            libre para reservar la pista.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {proximas.map((reserva) => (
              <li
                key={reserva.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-semibold capitalize text-slate-900">
                    {formatearFechaBonita(reserva.fecha)}
                  </p>
                  <p className="text-sm text-emerald-700">
                    {reserva.hora}
                    {reserva.horaFin ? ` – ${reserva.horaFin}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={cancelandoId === reserva.id}
                  onClick={() => onCancelar(reserva.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  {cancelandoId === reserva.id ? 'Cancelando...' : 'Cancelar'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Historial de reservas ya celebradas (solo lectura) */}
      {pasadas.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-600">
            Historial de reservas pasadas ({pasadas.length})
          </h3>
          <ul className="divide-y divide-slate-100">
            {pasadas.map((reserva) => (
              <li
                key={reserva.id}
                className="flex items-center justify-between py-2.5 text-sm text-slate-500 first:pt-0 last:pb-0"
              >
                <span className="capitalize">
                  {formatearFechaBonita(reserva.fecha)}
                </span>
                <span className="font-medium">
                  {reserva.hora}
                  {reserva.horaFin ? ` – ${reserva.horaFin}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
