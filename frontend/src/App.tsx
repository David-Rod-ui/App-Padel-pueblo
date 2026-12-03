/**
 * Componente raíz de la aplicación web.
 * Coordina el estado principal: pestaña activa ("Disponibilidad" / "Mis reservas"),
 * fecha seleccionada, recarga de tramos desde la API, acciones de reserva/cancelación
 * y avisos de confirmación o error al usuario.
 */
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DateSelector, formatLocalDateISO } from './components/DateSelector';
import { MyBookings } from './components/MyBookings';
import { Navbar } from './components/Navbar';
import { SlotGrid } from './components/SlotGrid';
import { useAuth } from './context/AuthContext';
import { api } from './services/api';
import { DisponibilidadResponse, ReservaUsuario } from './types';

interface Feedback {
  tipo: 'ok' | 'error';
  texto: string;
}

type Pestana = 'pista' | 'mis-reservas';

export function App({ googleConfigurado }: { googleConfigurado: boolean }) {
  const { usuario } = useAuth();
  const [pestana, setPestana] = useState<Pestana>('pista');
  const [fecha, setFecha] = useState<string>(() => formatLocalDateISO(new Date()));
  const [disponibilidad, setDisponibilidad] =
    useState<DisponibilidadResponse | null>(null);
  const [misReservas, setMisReservas] = useState<ReservaUsuario[]>([]);
  const [cargandoSlots, setCargandoSlots] = useState(true);
  const [cargandoMisReservas, setCargandoMisReservas] = useState(false);
  const [procesandoHora, setProcesandoHora] = useState<string | null>(null);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  // Carga los tramos horarios del día seleccionado desde el backend
  const cargarDisponibilidad = useCallback(async (fechaObjetivo: string) => {
    setCargandoSlots(true);
    try {
      const data = await api.obtenerDisponibilidad(fechaObjetivo);
      setDisponibilidad(data);
    } catch (error) {
      setFeedback({
        tipo: 'error',
        texto:
          error instanceof Error
            ? error.message
            : 'No se pudo cargar la disponibilidad de la pista.',
      });
    } finally {
      setCargandoSlots(false);
    }
  }, []);

  // Carga las reservas del usuario cuando tiene sesión iniciada
  const cargarMisReservas = useCallback(async () => {
    if (!usuario) {
      setMisReservas([]);
      return;
    }
    setCargandoMisReservas(true);
    try {
      const data = await api.obtenerMisReservas();
      setMisReservas(data.reservas);
    } catch (error) {
      setFeedback({
        tipo: 'error',
        texto:
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar tus reservas.',
      });
    } finally {
      setCargandoMisReservas(false);
    }
  }, [usuario]);

  // Refresca la cuadrícula cada vez que cambia la fecha o el usuario inicia/cierra sesión
  useEffect(() => {
    void cargarDisponibilidad(fecha);
  }, [fecha, usuario, cargarDisponibilidad]);

  // Refresca "Mis reservas" al cambiar el estado de autenticación
  useEffect(() => {
    void cargarMisReservas();
  }, [usuario, cargarMisReservas]);

  // Crea una reserva y refresca la pantalla (incluye gestión de conflicto HTTP 409)
  const handleReservar = async (hora: string) => {
    setFeedback(null);
    setProcesandoHora(hora);
    try {
      const res = await api.crearReserva(fecha, hora);
      setFeedback({ tipo: 'ok', texto: res.mensaje });
      await Promise.all([cargarDisponibilidad(fecha), cargarMisReservas()]);
    } catch (error) {
      setFeedback({
        tipo: 'error',
        texto:
          error instanceof Error
            ? error.message
            : 'No se pudo realizar la reserva.',
      });
      // Recargamos disponibilidad por si otro vecino reservó ese tramo instantes antes
      await cargarDisponibilidad(fecha);
    } finally {
      setProcesandoHora(null);
    }
  };

  // Cancela una reserva propia directamente desde la cuadrícula de horarios
  const handleCancelarDesdeGrid = async (reservaId: number, hora: string) => {
    setFeedback(null);
    setProcesandoHora(hora);
    try {
      const res = await api.cancelarReserva(reservaId);
      setFeedback({ tipo: 'ok', texto: res.mensaje });
      await Promise.all([cargarDisponibilidad(fecha), cargarMisReservas()]);
    } catch (error) {
      setFeedback({
        tipo: 'error',
        texto:
          error instanceof Error
            ? error.message
            : 'No se pudo cancelar la reserva.',
      });
    } finally {
      setProcesandoHora(null);
    }
  };

  // Cancela una reserva propia desde la pestaña "Mis reservas"
  const handleCancelarDesdeLista = async (reservaId: number) => {
    setFeedback(null);
    setCancelandoId(reservaId);
    try {
      const res = await api.cancelarReserva(reservaId);
      setFeedback({ tipo: 'ok', texto: res.mensaje });
      await Promise.all([cargarDisponibilidad(fecha), cargarMisReservas()]);
    } catch (error) {
      setFeedback({
        tipo: 'error',
        texto:
          error instanceof Error
            ? error.message
            : 'No se pudo cancelar la reserva.',
      });
    } finally {
      setCancelandoId(null);
    }
  };

  const proximasCount = misReservas.filter((r) => !r.esPasada).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        googleConfigurado={googleConfigurado}
        onAuthError={(texto) => setFeedback({ tipo: 'error', texto })}
        onAuthSuccess={(texto) => setFeedback({ tipo: 'ok', texto })}
      />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        {/* Banner de notificación (éxito o error) */}
        {feedback && (
          <div
            role="alert"
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.tipo === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.tipo === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.texto}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Cerrar mensaje"
              className="rounded p-1 hover:bg-black/5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Pestañas de navegación entre disponibilidad y reservas personales */}
        <div className="flex gap-2 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => setPestana('pista')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              pestana === 'pista'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Disponibilidad de la pista
          </button>

          {usuario && (
            <button
              type="button"
              onClick={() => setPestana('mis-reservas')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                pestana === 'mis-reservas'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              Mis reservas ({proximasCount})
            </button>
          )}
        </div>

        {/* Contenido dinámico según la pestaña activa */}
        {pestana === 'pista' ? (
          <div className="space-y-5">
            <DateSelector fechaSeleccionada={fecha} onChangeFecha={setFecha} />
            <SlotGrid
              tramos={disponibilidad?.tramos || []}
              duracionMinutos={disponibilidad?.duracionMinutos || 90}
              autenticado={Boolean(usuario)}
              cargando={cargandoSlots}
              procesandoHora={procesandoHora}
              onReservar={handleReservar}
              onCancelar={handleCancelarDesdeGrid}
            />
          </div>
        ) : (
          <MyBookings
            reservas={misReservas}
            cargando={cargandoMisReservas}
            cancelandoId={cancelandoId}
            onCancelar={handleCancelarDesdeLista}
          />
        )}
      </main>
    </div>
  );
}

export default App;
