/**
 * Selector de fecha para consultar la disponibilidad de la pista.
 * Combina una barra rápida con los próximos 14 días y un selector de calendario nativo.
 */
import { Calendar } from 'lucide-react';

interface DateSelectorProps {
  fechaSeleccionada: string;
  onChangeFecha: (nuevaFecha: string) => void;
}

/**
 * Formatea un objeto `Date` local a `YYYY-MM-DD` sin pasar por UTC
 * (evita que a medianoche en España cambie de día por error).
 */
export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Genera el listado de los próximos N días a partir de hoy con etiquetas en español.
 */
function generarProximosDias(cantidad = 14): {
  iso: string;
  diaSemana: string;
  diaMes: string;
  esHoy: boolean;
}[] {
  const hoy = new Date();
  const formatterDia = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });
  const formatterMes = new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
  });

  return Array.from({ length: cantidad }, (_, i) => {
    const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
    return {
      iso: formatLocalDateISO(fecha),
      diaSemana: formatterDia.format(fecha).replace('.', ''),
      diaMes: formatterMes.format(fecha),
      esHoy: i === 0,
    };
  });
}

export function DateSelector({
  fechaSeleccionada,
  onChangeFecha,
}: DateSelectorProps) {
  const dias = generarProximosDias(14);
  const hoyIso = dias[0].iso;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-emerald-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Selecciona una fecha
          </h2>
        </div>

        {/* Selector de calendario nativo para elegir fechas más lejanas */}
        <input
          type="date"
          value={fechaSeleccionada}
          min={hoyIso}
          onChange={(e) => {
            if (e.target.value) onChangeFecha(e.target.value);
          }}
          aria-label="Elegir fecha en calendario"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
      </div>

      {/* Carrusel horizontal con botones rápidos para los próximos 14 días */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {dias.map((dia) => {
          const activo = dia.iso === fechaSeleccionada;
          return (
            <button
              key={dia.iso}
              type="button"
              onClick={() => onChangeFecha(dia.iso)}
              className={`flex min-w-[78px] flex-col items-center rounded-xl border px-3 py-2 text-center transition ${
                activo
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50'
              }`}
            >
              <span
                className={`text-xs font-medium capitalize ${
                  activo ? 'text-emerald-100' : 'text-slate-500'
                }`}
              >
                {dia.esHoy ? 'Hoy' : dia.diaSemana}
              </span>
              <span className="mt-0.5 text-sm font-bold">{dia.diaMes}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
