/**
 * Componente raíz de FramonPadel (diseño Google Stitch integrado con el backend Spring Boot).
 * Flujo de pantallas:
 *   1. Sin sesión Google -> InicioSesionView
 *   2. Con sesión Google pero sin clave validada -> ClaveReservaView (clave provisional)
 *   3. Acceso completo -> AppHeader + CalendarioView / MisReservasView / NormasView
 */
import { useCallback, useEffect, useState } from 'react';
import { AppHeader, VistaApp } from './components/AppHeader';
import { AuthFlowView } from './components/AuthFlowView';
import { CalendarioView, formatLocalDateISO } from './components/CalendarioView';
import { MisReservasView } from './components/MisReservasView';
import { NormasView } from './components/NormasView';
import { StitchBackdrop } from './components/StitchBackdrop';
import { useAuth } from './context/AuthContext';
import { api } from './services/api';
import { DisponibilidadResponse, ReservaUsuario } from './types';

interface Feedback {
  tipo: 'ok' | 'error';
  texto: string;
}

export function App({ googleConfigurado }: { googleConfigurado: boolean }) {
  const { usuario, cargandoAuth, claveValidada } = useAuth();
  const [vista, setVista] = useState<VistaApp>('calendario');
  const [fecha, setFecha] = useState<string>(() => formatLocalDateISO(new Date()));
  const [disponibilidad, setDisponibilidad] =
    useState<DisponibilidadResponse | null>(null);
  const [misReservas, setMisReservas] = useState<ReservaUsuario[]>([]);
  const [cargandoSlots, setCargandoSlots] = useState(true);
  const [cargandoMisReservas, setCargandoMisReservas] = useState(false);
  const [reservando, setReservando] = useState(false);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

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

  useEffect(() => {
    if (usuario && claveValidada) {
      void cargarDisponibilidad(fecha);
    }
  }, [fecha, usuario, claveValidada, cargarDisponibilidad]);

  useEffect(() => {
    if (usuario && claveValidada) {
      void cargarMisReservas();
    }
  }, [usuario, claveValidada, cargarMisReservas]);

  const handleConfirmarReserva = async (hora: string) => {
    setFeedback(null);
    setReservando(true);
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
      await cargarDisponibilidad(fecha);
    } finally {
      setReservando(false);
    }
  };

  const handleCancelarReserva = async (reservaId: number) => {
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

  const cambiarVista = (nuevaVista: VistaApp) => {
    setFeedback(null);
    setVista(nuevaVista);
  };

  // Pantalla de carga inicial dentro de 100dvh
  if (cargandoAuth) {
    return (
      <main className="h-[100dvh] max-h-[100dvh] md:min-h-screen w-full flex items-center justify-center p-gutter-md relative overflow-hidden">
        <StitchBackdrop />
        <div className="relative z-10 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-xl px-gutter-xl py-gutter-lg flex items-center gap-gutter-md">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-brand-gold">
            <img
              src="/images/logo-framonpadel.jpg"
              alt="FramonPadel"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <span className="font-headline text-title-md text-light-on-surface">
            Cargando FramonPadel...
          </span>
        </div>
      </main>
    );
  }

  // Pasos 1 y 2 unificados con transición deslizante (Inicio de sesión -> Clave)
  if (!usuario || !claveValidada) {
    return <AuthFlowView googleConfigurado={googleConfigurado} />;
  }

  // Paso 3: Shell principal bloqueado en 100dvh en móvil (< 768px) sin scroll global
  return (
    <div className="h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col md:min-h-screen md:h-auto md:max-h-none w-full relative">
      <StitchBackdrop />

      <AppHeader vistaActual={vista} onCambiarVista={cambiarVista} />

      <main className="relative z-10 flex-1 min-h-0 w-full px-2.5 pb-2.5 md:px-gutter-xl md:pb-gutter-lg flex flex-col overflow-hidden">
        <div key={vista} className="view-enter flex-1 min-h-0 flex flex-col">
          {vista === 'calendario' && (
            <CalendarioView
              fechaSeleccionada={fecha}
              disponibilidad={disponibilidad}
              cargando={cargandoSlots}
              reservando={reservando}
              cancelandoId={cancelandoId}
              feedback={feedback}
              onCambiarFecha={(nuevaFecha) => {
                setFeedback(null);
                setFecha(nuevaFecha);
              }}
              onConfirmarReserva={handleConfirmarReserva}
              onCancelarReserva={handleCancelarReserva}
            />
          )}

          {vista === 'mis-reservas' && (
            <MisReservasView
              reservas={misReservas}
              cargando={cargandoMisReservas}
              cancelandoId={cancelandoId}
              feedback={feedback}
              onCancelarReserva={handleCancelarReserva}
              onIrAlCalendario={() => cambiarVista('calendario')}
            />
          )}

          {vista === 'normas' && (
            <NormasView
              duracionMinutos={disponibilidad?.duracionMinutos}
              onIrAlCalendario={() => cambiarVista('calendario')}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
