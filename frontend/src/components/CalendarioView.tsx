/**
 * Vista "Calendario de Reservas" — Diseño Google Stitch (FramonPadel).
 * Conectada en tiempo real a:
 *   - GET /api/reservas/disponibilidad?fecha=YYYY-MM-DD
 *   - POST /api/reservas
 */
import { useEffect, useMemo, useState } from 'react';
import { DisponibilidadResponse, SlotDisponibilidad } from '../types';

interface CalendarioViewProps {
  fechaSeleccionada: string;
  disponibilidad: DisponibilidadResponse | null;
  cargando: boolean;
  reservando: boolean;
  feedback: { tipo: 'ok' | 'error'; texto: string } | null;
  onCambiarFecha: (nuevaFecha: string) => void;
  onConfirmarReserva: (hora: string) => Promise<void>;
}

export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDateISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function obtenerLunesDeSemana(fecha: Date): Date {
  const copia = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  const diaSemana = copia.getDay(); // 0 = Domingo, 1 = Lunes...
  const desplazamiento = diaSemana === 0 ? -6 : 1 - diaSemana;
  copia.setDate(copia.getDate() + desplazamiento);
  return copia;
}

function capitalizar(texto: string): string {
  if (!texto) return '';
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function formatearDiaLargo(iso: string): string {
  const fecha = parseLocalDateISO(iso);
  const texto = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(fecha);
  return capitalizar(texto);
}

function formatearMesAnio(fecha: Date): string {
  const texto = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(fecha);
  return capitalizar(texto);
}

export function CalendarioView({
  fechaSeleccionada,
  disponibilidad,
  cargando,
  reservando,
  feedback,
  onCambiarFecha,
  onConfirmarReserva,
}: CalendarioViewProps) {
  const [inicioSemana, setInicioSemana] = useState<Date>(() =>
    obtenerLunesDeSemana(parseLocalDateISO(fechaSeleccionada))
  );
  const [horaSeleccionada, setHoraSeleccionada] = useState<string | null>(null);

  const hoyIso = useMemo(() => formatLocalDateISO(new Date()), []);

  // Al cambiar de fecha o recargar tramos, limpiamos la selección si ese tramo ya no está libre
  useEffect(() => {
    if (!disponibilidad || !horaSeleccionada) return;
    const sigueDisponible = disponibilidad.tramos.some(
      (t) => t.hora === horaSeleccionada && t.estado === 'disponible'
    );
    if (!sigueDisponible) {
      setHoraSeleccionada(null);
    }
  }, [disponibilidad, horaSeleccionada]);

  const diasSemana = useMemo(() => {
    const formatterCorto = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });
    return Array.from({ length: 7 }, (_, i) => {
      const fecha = new Date(
        inicioSemana.getFullYear(),
        inicioSemana.getMonth(),
        inicioSemana.getDate() + i
      );
      const iso = formatLocalDateISO(fecha);
      return {
        iso,
        etiquetaDia: capitalizar(formatterCorto.format(fecha).replace('.', '')),
        numeroDia: fecha.getDate(),
        esPasado: iso < hoyIso,
      };
    });
  }, [inicioSemana, hoyIso]);

  const cambiarSemana = (desplazamientoDias: number) => {
    const nuevoLunes = new Date(
      inicioSemana.getFullYear(),
      inicioSemana.getMonth(),
      inicioSemana.getDate() + desplazamientoDias
    );
    setInicioSemana(nuevoLunes);

    // Seleccionamos automáticamente el primer día no pasado de la semana (o el lunes)
    const lunesIso = formatLocalDateISO(nuevoLunes);
    const fechaObjetivo = lunesIso < hoyIso ? hoyIso : lunesIso;
    setHoraSeleccionada(null);
    onCambiarFecha(fechaObjetivo);
  };

  const tramoSeleccionado: SlotDisponibilidad | undefined =
    disponibilidad?.tramos.find((t) => t.hora === horaSeleccionada);

  const handleReservar = async () => {
    if (!horaSeleccionada) return;
    await onConfirmarReserva(horaSeleccionada);
    setHoraSeleccionada(null);
  };

  const mesVisible = useMemo(() => {
    const jueves = new Date(
      inicioSemana.getFullYear(),
      inicioSemana.getMonth(),
      inicioSemana.getDate() + 3
    );
    return formatearMesAnio(jueves);
  }, [inicioSemana]);

  return (
    <section
      aria-label="Calendario de horas disponibles"
      className="flex-1 w-full rounded-xl bg-light-surface-container-lowest shadow-2xl border border-light-outline-variant p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-md"
    >
      {/* Cabecera del calendario y selector de semana */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface tracking-tight">
            Reserva de pista
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Selecciona el día y la hora disponible en Cabeza de Framontanos
          </p>
        </div>

        {/* Selector de semana */}
        <div className="inline-flex items-center gap-gutter-sm rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-sm py-gutter-xs">
          <button
            type="button"
            aria-label="Semana anterior"
            onClick={() => cambiarSemana(-7)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <span className="font-label text-label-md text-light-on-surface px-gutter-xs min-w-[125px] text-center">
            {mesVisible}
          </span>
          <button
            type="button"
            aria-label="Semana siguiente"
            onClick={() => cambiarSemana(7)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>
      </div>

      {/* Franja de 7 días de la semana */}
      <div
        role="tablist"
        aria-label="Días de la semana"
        className="grid grid-cols-7 gap-gutter-xs sm:gap-gutter-sm"
      >
        {diasSemana.map((dia) => {
          const seleccionado = dia.iso === fechaSeleccionada;
          return (
            <button
              key={dia.iso}
              type="button"
              role="tab"
              aria-selected={seleccionado}
              onClick={() => {
                setHoraSeleccionada(null);
                onCambiarFecha(dia.iso);
              }}
              className={`flex flex-col items-center justify-center rounded-lg py-gutter-sm px-gutter-xs transition-colors duration-state-change ease-state-change cursor-pointer ${
                seleccionado
                  ? 'bg-brand-gold text-brand-espresso shadow-md'
                  : dia.esPasado
                    ? 'bg-light-surface-container-high/60 text-light-on-surface-variant opacity-70 hover:bg-light-surface-container'
                    : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
              }`}
            >
              <span
                className={`font-label text-label-sm ${
                  seleccionado ? 'text-brand-espresso' : 'text-light-on-surface-variant'
                }`}
              >
                {dia.etiquetaDia}
              </span>
              <span className="font-headline text-title-md tabular-nums">
                {dia.numeroDia}
              </span>
            </button>
          );
        })}
      </div>

      {/* Leyenda de estados */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-md text-light-on-surface">
          Horas disponibles ({disponibilidad?.duracionMinutos ?? 90} min)
        </span>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
            <span className="w-3 h-3 rounded-full bg-light-surface-container-lowest border border-light-outline" />
            <span>Disponible</span>
          </span>
          <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
            <span className="w-3 h-3 rounded-full bg-brand-gold" />
            <span>Seleccionada</span>
          </span>
          <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
            <span className="w-3 h-3 rounded-full bg-success-container border border-success" />
            <span>Tu reserva</span>
          </span>
          <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
            <span className="w-3 h-3 rounded-full bg-light-surface-container-high border border-light-outline-variant" />
            <span>Reservada</span>
          </span>
        </div>
      </div>

      {/* Cuadrícula de tramos horarios reales del backend */}
      {cargando ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md flex-1">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="min-h-[82px] animate-pulse rounded-xl bg-light-surface-container-low border border-light-outline-variant"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md flex-1">
          {(disponibilidad?.tramos ?? []).map((tramo) => {
            const seleccionada = horaSeleccionada === tramo.hora;
            const etiquetaHora = `${tramo.hora} - ${tramo.horaFin}`;

            if (tramo.esMia) {
              return (
                <button
                  key={tramo.hora}
                  type="button"
                  disabled
                  className="flex flex-col items-center justify-center gap-gutter-xs rounded-xl border-2 border-success bg-success-container px-gutter-sm py-gutter-md sm:p-gutter-md text-on-success-container cursor-default"
                >
                  <span className="font-mono text-body-md tabular-nums">
                    {etiquetaHora}
                  </span>
                  <span className="font-label text-label-sm text-success">
                    Tu reserva
                  </span>
                </button>
              );
            }

            if (tramo.estado === 'ocupada') {
              return (
                <button
                  key={tramo.hora}
                  type="button"
                  disabled
                  className="flex flex-col items-center justify-center gap-gutter-xs rounded-xl border border-light-outline-variant bg-light-surface-container-high px-gutter-sm py-gutter-md sm:p-gutter-md text-light-on-surface-variant cursor-not-allowed"
                >
                  <span className="font-mono text-body-md tabular-nums">
                    {etiquetaHora}
                  </span>
                  <span className="font-label text-label-sm">
                    {tramo.reservadoPor ? `Reservada (${tramo.reservadoPor})` : 'Reservada'}
                  </span>
                </button>
              );
            }

            if (tramo.estado === 'pasada') {
              return (
                <button
                  key={tramo.hora}
                  type="button"
                  disabled
                  className="flex flex-col items-center justify-center gap-gutter-xs rounded-xl border border-light-outline-variant bg-light-surface-container-high/50 px-gutter-sm py-gutter-md sm:p-gutter-md text-light-outline opacity-65 cursor-not-allowed"
                >
                  <span className="font-mono text-body-md tabular-nums">
                    {etiquetaHora}
                  </span>
                  <span className="font-label text-label-sm">Hora pasada</span>
                </button>
              );
            }

            return (
              <button
                key={tramo.hora}
                type="button"
                aria-pressed={seleccionada}
                onClick={() =>
                  setHoraSeleccionada(seleccionada ? null : tramo.hora)
                }
                className={`flex flex-col items-center justify-center gap-gutter-xs rounded-xl px-gutter-sm py-gutter-md sm:p-gutter-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                  seleccionada
                    ? 'border-2 border-brand-amber bg-brand-gold text-brand-espresso shadow-md'
                    : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-brand-gold hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-mono text-body-md tabular-nums">
                  {etiquetaHora}
                </span>
                <span
                  className={`font-label text-label-sm ${
                    seleccionada ? 'text-brand-espresso' : 'text-light-primary'
                  }`}
                >
                  {seleccionada ? 'Seleccionada' : 'Disponible'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Barra inferior de confirmación */}
      <article className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md text-center sm:text-left">
          <div className="hidden sm:flex w-10 h-10 rounded-full bg-light-surface-container items-center justify-center text-light-primary shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              event_available
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Turno seleccionado
            </span>
            <span className="font-headline text-title-md text-light-on-surface tabular-nums">
              {tramoSeleccionado
                ? `${formatearDiaLargo(fechaSeleccionada)} · ${tramoSeleccionado.hora} - ${tramoSeleccionado.horaFin}`
                : `${formatearDiaLargo(fechaSeleccionada)} · Elige un tramo disponible`}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={!tramoSeleccionado || reservando}
          onClick={handleReservar}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-gold px-gutter-xl py-gutter-md text-brand-espresso shadow-md hover:bg-brand-amber focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-all duration-state-change ease-state-change disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <span className="font-label text-label-lg">
            {reservando ? 'Reservando...' : 'Reservar pista'}
          </span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            check
          </span>
        </button>
      </article>

      {/* Mensaje inline de confirmación o error */}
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
    </section>
  );
}
