/**
 * Vista "Calendario de Reservas" — Diseño Google Stitch (FramonPadel).
 * Conectada en tiempo real a:
 *   - GET /api/reservas/disponibilidad?fecha=YYYY-MM-DD
 *   - POST /api/reservas (previa confirmación en modal)
 *   - DELETE /api/reservas/:id (previa confirmación en modal)
 */
import { useEffect, useMemo, useState } from 'react';
import { DisponibilidadResponse, SlotDisponibilidad } from '../types';
import { ConfirmModal } from './ConfirmModal';

interface CalendarioViewProps {
  fechaSeleccionada: string;
  disponibilidad: DisponibilidadResponse | null;
  cargando: boolean;
  reservando: boolean;
  cancelandoId: number | null;
  feedback: { tipo: 'ok' | 'error'; texto: string } | null;
  onCambiarFecha: (nuevaFecha: string) => void;
  onConfirmarReserva: (hora: string) => Promise<void>;
  onCancelarReserva: (reservaId: number) => Promise<void>;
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
  cancelandoId,
  feedback,
  onCambiarFecha,
  onConfirmarReserva,
  onCancelarReserva,
}: CalendarioViewProps) {
  const [inicioSemana, setInicioSemana] = useState<Date>(() =>
    obtenerLunesDeSemana(parseLocalDateISO(fechaSeleccionada))
  );
  // Tramo libre seleccionado para reservar
  const [horaSeleccionada, setHoraSeleccionada] = useState<string | null>(null);
  // Tramo propio seleccionado para cancelar desde el calendario
  const [reservaSeleccionadaId, setReservaSeleccionadaId] = useState<number | null>(null);
  // Control del modal de confirmación ('reservar' | 'cancelar' | null)
  const [modalAccion, setModalAccion] = useState<'reservar' | 'cancelar' | null>(null);
  // Dirección de barrido al navegar entre semanas, días o turnos
  const [direccionSemana, setDireccionSemana] = useState<'adelante' | 'atras' | null>(null);
  const [direccionDia, setDireccionDia] = useState<'adelante' | 'atras' | null>(null);
  const [direccionTurno, setDireccionTurno] = useState<'adelante' | 'atras' | null>(null);

  const hoyIso = useMemo(() => formatLocalDateISO(new Date()), []);

  // Limpia selecciones obsoletas tras recargar disponibilidad
  useEffect(() => {
    if (!disponibilidad) return;

    if (horaSeleccionada) {
      const sigueDisponible = disponibilidad.tramos.some(
        (t) => t.hora === horaSeleccionada && t.estado === 'disponible'
      );
      if (!sigueDisponible) {
        setHoraSeleccionada(null);
      }
    }

    if (reservaSeleccionadaId !== null) {
      const sigueSiendoMia = disponibilidad.tramos.some(
        (t) => t.esMia && t.reservaId === reservaSeleccionadaId
      );
      if (!sigueSiendoMia) {
        setReservaSeleccionadaId(null);
      }
    }
  }, [disponibilidad, horaSeleccionada, reservaSeleccionadaId]);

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
    const dir = desplazamientoDias > 0 ? 'adelante' : 'atras';
    setDireccionSemana(dir);
    setDireccionDia(dir);
    setDireccionTurno(dir);

    const nuevoLunes = new Date(
      inicioSemana.getFullYear(),
      inicioSemana.getMonth(),
      inicioSemana.getDate() + desplazamientoDias
    );
    setInicioSemana(nuevoLunes);

    const lunesIso = formatLocalDateISO(nuevoLunes);
    const fechaObjetivo = lunesIso < hoyIso ? hoyIso : lunesIso;
    setHoraSeleccionada(null);
    setReservaSeleccionadaId(null);
    onCambiarFecha(fechaObjetivo);
  };

  const seleccionarDia = (nuevoIso: string) => {
    if (nuevoIso === fechaSeleccionada) return;
    const dir = nuevoIso > fechaSeleccionada ? 'adelante' : 'atras';
    setDireccionDia(dir);
    setDireccionTurno(dir);
    setHoraSeleccionada(null);
    setReservaSeleccionadaId(null);
    onCambiarFecha(nuevoIso);
  };

  const claseBarrido = (dir: 'adelante' | 'atras' | null): string => {
    if (dir === 'adelante') return 'slide-from-right';
    if (dir === 'atras') return 'slide-from-left';
    return '';
  };

  const claveSemana = formatLocalDateISO(inicioSemana);

  const tramoLibreSeleccionado: SlotDisponibilidad | undefined =
    disponibilidad?.tramos.find((t) => t.hora === horaSeleccionada);

  const tramoPropioSeleccionado: SlotDisponibilidad | undefined =
    disponibilidad?.tramos.find(
      (t) => t.esMia && t.reservaId === reservaSeleccionadaId
    );

  // Si el usuario tiene una única reserva propia en este día y no ha elegido otro tramo,
  // la enlazamos automáticamente al botón de cancelar para agilizar la acción
  const misTramosDelDia = useMemo(
    () =>
      (disponibilidad?.tramos ?? []).filter(
        (t) => t.esMia && t.reservaId !== null
      ),
    [disponibilidad]
  );

  const tramoObjetivoCancelacion: SlotDisponibilidad | undefined =
    tramoPropioSeleccionado ??
    (!tramoLibreSeleccionado && misTramosDelDia.length === 1
      ? misTramosDelDia[0]
      : undefined);

  const handleConfirmarModal = async () => {
    if (modalAccion === 'reservar' && tramoLibreSeleccionado) {
      await onConfirmarReserva(tramoLibreSeleccionado.hora);
      setHoraSeleccionada(null);
      setModalAccion(null);
    } else if (
      modalAccion === 'cancelar' &&
      tramoObjetivoCancelacion?.reservaId
    ) {
      await onCancelarReserva(tramoObjetivoCancelacion.reservaId);
      setReservaSeleccionadaId(null);
      setModalAccion(null);
    }
  };

  const mesVisible = useMemo(() => {
    const jueves = new Date(
      inicioSemana.getFullYear(),
      inicioSemana.getMonth(),
      inicioSemana.getDate() + 3
    );
    return formatearMesAnio(jueves);
  }, [inicioSemana]);

  const fechaBonita = formatearDiaLargo(fechaSeleccionada);
  const procesandoModal =
    modalAccion === 'reservar'
      ? reservando
      : modalAccion === 'cancelar'
        ? cancelandoId !== null
        : false;

  return (
    <>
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
              Selecciona un tramo libre para reservar o pulsa sobre tu reserva para cancelarla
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

        {/* Franja de 7 días de la semana con barrido direccional */}
        <div className="overflow-x-hidden py-1 -my-1">
          <div
            key={claveSemana}
            role="tablist"
            aria-label="Días de la semana"
            className={`grid grid-cols-7 gap-gutter-xs sm:gap-gutter-sm ${claseBarrido(direccionSemana)}`}
          >
            {diasSemana.map((dia) => {
              const seleccionado = dia.iso === fechaSeleccionada;
              return (
                <button
                  key={dia.iso}
                  type="button"
                  role="tab"
                  aria-selected={seleccionado}
                  onClick={() => seleccionarDia(dia.iso)}
                  className={`flex flex-col items-center justify-center rounded-lg py-gutter-sm px-gutter-xs transition-colors duration-state-change ease-state-change cursor-pointer ${
                    seleccionado
                      ? 'active-selectable bg-brand-gold text-brand-espresso shadow-md'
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

        {/* Cuadrícula de tramos horarios reales del backend con barrido direccional */}
        <div className="overflow-x-hidden flex-1 flex flex-col py-1 -my-1">
          {cargando ? (
            <div
              key={`loading-${fechaSeleccionada}`}
              className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md flex-1 ${claseBarrido(direccionDia)}`}
            >
              {Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className="min-h-[82px] animate-pulse rounded-xl bg-light-surface-container-low border border-light-outline-variant"
                />
              ))}
            </div>
          ) : (
            <div
              key={`slots-${fechaSeleccionada}`}
              className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md flex-1 ${claseBarrido(direccionDia)}`}
            >
              {(disponibilidad?.tramos ?? []).map((tramo) => {
                const seleccionadaLibre = horaSeleccionada === tramo.hora;
                const seleccionadaPropia =
                  tramo.esMia &&
                  tramo.reservaId !== null &&
                  reservaSeleccionadaId === tramo.reservaId;
                const etiquetaHora = `${tramo.hora} - ${tramo.horaFin}`;

                // Tramo propio: clicable para seleccionar y cancelar desde el calendario
                if (tramo.esMia && tramo.reservaId !== null) {
                  return (
                    <button
                      key={tramo.hora}
                      type="button"
                      aria-pressed={seleccionadaPropia}
                      onClick={() => {
                        const horaAnterior =
                          tramoLibreSeleccionado?.hora ??
                          tramoObjetivoCancelacion?.hora;
                        if (horaAnterior && tramo.hora !== horaAnterior) {
                          setDireccionTurno(
                            tramo.hora > horaAnterior ? 'adelante' : 'atras'
                          );
                        }
                        setHoraSeleccionada(null);
                        setReservaSeleccionadaId(
                          seleccionadaPropia ? null : tramo.reservaId
                        );
                      }}
                      className={`flex flex-col items-center justify-center gap-gutter-xs rounded-xl px-gutter-sm py-gutter-md sm:p-gutter-md transition-all duration-state-change ease-state-change cursor-pointer ${
                        seleccionadaPropia
                          ? 'active-selectable border-2 border-light-error bg-light-error/10 text-light-error shadow-md'
                          : 'border-2 border-success bg-success-container text-on-success-container hover:shadow-md'
                      }`}
                    >
                      <span className="font-mono text-body-md tabular-nums">
                        {etiquetaHora}
                      </span>
                      <span
                        className={`font-label text-label-sm ${
                          seleccionadaPropia ? 'text-light-error' : 'text-success'
                        }`}
                      >
                        {seleccionadaPropia ? 'Seleccionada para cancelar' : 'Tu reserva'}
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
                    aria-pressed={seleccionadaLibre}
                    onClick={() => {
                      const horaAnterior =
                        tramoLibreSeleccionado?.hora ??
                        tramoObjetivoCancelacion?.hora;
                      if (horaAnterior && tramo.hora !== horaAnterior) {
                        setDireccionTurno(
                          tramo.hora > horaAnterior ? 'adelante' : 'atras'
                        );
                      } else {
                        setDireccionTurno('adelante');
                      }
                      setReservaSeleccionadaId(null);
                      setHoraSeleccionada(seleccionadaLibre ? null : tramo.hora);
                    }}
                    className={`flex flex-col items-center justify-center gap-gutter-xs rounded-xl px-gutter-sm py-gutter-md sm:p-gutter-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                      seleccionadaLibre
                        ? 'active-selectable border-2 border-brand-amber bg-brand-gold text-brand-espresso shadow-md'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-brand-gold hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="font-mono text-body-md tabular-nums">
                      {etiquetaHora}
                    </span>
                    <span
                      className={`font-label text-label-sm ${
                        seleccionadaLibre ? 'text-brand-espresso' : 'text-light-primary'
                      }`}
                    >
                      {seleccionadaLibre ? 'Seleccionada' : 'Disponible'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Barra inferior con resumen + botones de Cancelar reserva y Reservar pista */}
        <article className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col lg:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md text-center lg:text-left">
            <div className="hidden sm:flex w-10 h-10 rounded-full bg-light-surface-container items-center justify-center text-light-primary shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {tramoObjetivoCancelacion && !tramoLibreSeleccionado
                  ? 'event_busy'
                  : 'event_available'}
              </span>
            </div>
            <div className="flex flex-col overflow-x-hidden">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {tramoObjetivoCancelacion && !tramoLibreSeleccionado
                  ? 'Tu reserva en este día'
                  : 'Turno seleccionado'}
              </span>
              <span
                key={`${fechaSeleccionada}-${tramoLibreSeleccionado?.hora ?? tramoObjetivoCancelacion?.hora ?? 'none'}`}
                className={`font-headline text-title-md text-light-on-surface tabular-nums ${claseBarrido(direccionTurno)}`}
              >
                {tramoLibreSeleccionado
                  ? `${fechaBonita} · ${tramoLibreSeleccionado.hora} - ${tramoLibreSeleccionado.horaFin}`
                  : tramoObjetivoCancelacion
                    ? `${fechaBonita} · ${tramoObjetivoCancelacion.hora} - ${tramoObjetivoCancelacion.horaFin}`
                    : `${fechaBonita} · Elige un tramo disponible`}
              </span>
            </div>
          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row items-center gap-gutter-sm">
            {/* Acción secundaria / destructiva suave: Cancelar reserva desde el calendario */}
            <button
              type="button"
              disabled={!tramoObjetivoCancelacion || cancelandoId !== null}
              onClick={() => setModalAccion('cancelar')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-error/40 bg-light-surface-container-lowest px-gutter-lg py-gutter-md text-light-error shadow-sm hover:bg-light-error hover:text-light-on-error hover:border-light-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error focus-visible:ring-offset-2 active:scale-[0.98] transition-all duration-state-change ease-state-change disabled:opacity-40 disabled:hover:bg-light-surface-container-lowest disabled:hover:text-light-error disabled:hover:border-light-error/40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
              <span className="font-label text-label-lg">Cancelar reserva</span>
            </button>

            {/* Acción principal: Reservar pista */}
            <button
              type="button"
              disabled={!tramoLibreSeleccionado || reservando}
              onClick={() => setModalAccion('reservar')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-gold px-gutter-xl py-gutter-md text-brand-espresso shadow-md hover:bg-brand-amber focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-all duration-state-change ease-state-change disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="font-label text-label-lg">
                {reservando ? 'Reservando...' : 'Reservar pista'}
              </span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                check
              </span>
            </button>
          </div>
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

      {/* Modal de confirmación para reservar o cancelar */}
      <ConfirmModal
        abierto={modalAccion !== null}
        variante={modalAccion === 'cancelar' ? 'cancelar' : 'reservar'}
        titulo={
          modalAccion === 'cancelar'
            ? '¿Cancelar esta reserva?'
            : '¿Confirmar reserva de pista?'
        }
        descripcion={
          modalAccion === 'cancelar'
            ? 'Al cancelar, el tramo horario volverá a quedar disponible para otros vecinos.'
            : 'Revisa los datos del turno antes de confirmar tu reserva en FramonPadel.'
        }
        fechaTexto={fechaBonita}
        horaTexto={
          modalAccion === 'cancelar' && tramoObjetivoCancelacion
            ? `${tramoObjetivoCancelacion.hora} - ${tramoObjetivoCancelacion.horaFin}`
            : tramoLibreSeleccionado
              ? `${tramoLibreSeleccionado.hora} - ${tramoLibreSeleccionado.horaFin}`
              : ''
        }
        textoConfirmar={
          modalAccion === 'cancelar'
            ? 'Sí, cancelar reserva'
            : 'Confirmar reserva'
        }
        cargando={procesandoModal}
        onConfirmar={() => void handleConfirmarModal()}
        onCerrar={() => setModalAccion(null)}
      />
    </>
  );
}
