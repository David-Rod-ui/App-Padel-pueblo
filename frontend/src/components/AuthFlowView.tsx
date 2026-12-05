/**
 * Flujo unificado de acceso — Diseño Google Stitch (FramonPadel).
 * Comparte exactamente el mismo recuadro exterior (mismo ancho, alto fijo/mínimo,
 * padding y alineación) para Inicio de Sesión y Clave de Reserva, aplicando una
 * transición fluida de desplazamiento hacia la izquierda (slide-left) al avanzar.
 */
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { FormEvent, useState } from 'react';
import { CLAVE_RESERVA_PROVISIONAL } from '../config/provisionalAuth';
import { useAuth } from '../context/AuthContext';
import { StitchBackdrop } from './StitchBackdrop';

interface AuthFlowViewProps {
  googleConfigurado: boolean;
}

export function AuthFlowView({ googleConfigurado }: AuthFlowViewProps) {
  const { usuario, iniciarSesionGoogle, validarClaveReserva, cerrarSesion } =
    useAuth();

  // Paso activo determinado por si ya existe sesión de Google
  const pasoClave = Boolean(usuario);

  const [errorLogin, setErrorLogin] = useState<string | null>(null);
  const [autenticando, setAutenticando] = useState(false);

  const [clave, setClave] = useState('');
  const [errorClave, setErrorClave] = useState<string | null>(null);

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) {
      setErrorLogin('No se recibió el token de Google. Inténtalo de nuevo.');
      return;
    }

    setErrorLogin(null);
    setAutenticando(true);
    try {
      await iniciarSesionGoogle(response.credential);
    } catch (error) {
      setErrorLogin(
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar sesión con Google.'
      );
    } finally {
      setAutenticando(false);
    }
  };

  const handleClaveSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorClave(null);

    if (!clave.trim()) {
      setErrorClave('Introduce la clave de reserva para continuar.');
      return;
    }

    const esValida = validarClaveReserva(clave);
    if (!esValida) {
      setErrorClave(
        `La clave no es correcta. Prueba con la clave provisional (${CLAVE_RESERVA_PROVISIONAL}).`
      );
    }
  };

  const handleVolverLogin = () => {
    setClave('');
    setErrorClave(null);
    cerrarSesion();
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-gutter-md sm:p-gutter-xl relative overflow-hidden">
      <StitchBackdrop />

      {/* Marco exterior único con dimensiones estrictamente idénticas para ambos pasos */}
      <section
        aria-label={pasoClave ? 'Introducir Clave de Reserva' : 'Acceso con Google'}
        className="view-enter relative z-10 w-full max-w-5xl rounded-xl bg-light-surface-container-lowest shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px] lg:h-[600px]"
      >
        {/* Panel izquierdo fijo: Ilustración del pueblo + divisores de onda SVG */}
        <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full bg-brand-gold overflow-hidden">
          <img
            src="/images/portada.jpg"
            alt="Casas tradicionales del pueblo de Cabeza de Framontanos bajo el sol"
            className="w-full h-full object-cover object-center"
          />

          {/* Onda vertical en escritorio */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 600"
            preserveAspectRatio="none"
            className="hidden lg:block absolute inset-y-0 -right-px w-24 h-full text-light-surface-container-lowest pointer-events-none"
          >
            <path
              d="M100,0 L100,600 L18,600 C55,480 -10,360 35,230 C72,120 42,40 12,0 Z"
              fill="currentColor"
            />
          </svg>

          {/* Onda horizontal en móvil */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 60"
            preserveAspectRatio="none"
            className="lg:hidden absolute inset-x-0 -bottom-px w-full h-10 text-light-surface-container-lowest pointer-events-none"
          >
            <path
              d="M0,60 L600,60 L600,15 C450,55 250,-5 0,35 Z"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* Panel derecho con viewport deslizante (overflow-x-hidden) */}
        <div className="lg:col-span-6 bg-light-surface-container-lowest relative overflow-x-hidden h-full">
          <div
            className={`flex w-[200%] h-full transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] will-change-transform ${
              pasoClave ? '-translate-x-1/2' : 'translate-x-0'
            }`}
          >
            {/* ==================== PASO 1: INICIO DE SESIÓN ==================== */}
            <div
              aria-hidden={pasoClave}
              className={`w-1/2 shrink-0 h-full flex flex-col justify-between px-gutter-md py-gutter-lg sm:px-section sm:py-gutter-xl text-center transition-opacity duration-300 ${
                pasoClave ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              {/* Espaciador superior equivalente a la barra de contexto del paso 2 */}
              <div className="h-9 flex items-center justify-center">
                <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface-variant">
                  Paso 1 de 2 · Identificación
                </span>
              </div>

              <div className="flex flex-col items-center my-auto py-gutter-sm">
                {/* Logo oficial */}
                <div className="mb-gutter-md flex flex-col items-center">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-brand-gold shadow-lg ring-4 ring-light-surface-container flex items-center justify-center">
                    <img
                      src="/images/logo-framonpadel.jpg"
                      alt="Logo oficial de FramonPadel"
                      className="w-full h-full object-cover object-top scale-105"
                    />
                  </div>
                </div>

                {/* Título de bienvenida */}
                <header className="mb-gutter-lg flex flex-col items-center gap-gutter-xs">
                  <h1 className="font-headline text-display-lg-mobile sm:text-headline-lg text-light-on-surface tracking-tight text-balance">
                    Bienvenido a FramonPadel
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-sm text-pretty">
                    Bienvenido a la web de la pista de pádel de Cabeza de Framontanos
                  </p>
                </header>

                {/* Caja destacada de acción con Google */}
                <article className="w-full max-w-sm rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col items-center gap-gutter-md">
                  <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container px-gutter-md py-gutter-xs font-label text-label-md text-light-on-secondary-container">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      bolt
                    </span>
                    <span>Acceso directo</span>
                  </span>

                  {googleConfigurado ? (
                    <div className="w-full flex flex-col items-center gap-gutter-sm">
                      <div className="rounded-full border-2 border-brand-gold bg-light-surface-container-lowest p-1 shadow-md transition-transform duration-200 hover:scale-[1.03]">
                        <GoogleLogin
                          onSuccess={handleGoogleSuccess}
                          onError={() =>
                            setErrorLogin('No se pudo completar el inicio de sesión con Google.')
                          }
                          text="continue_with"
                          shape="pill"
                          size="large"
                          locale="es"
                        />
                      </div>
                      {autenticando && (
                        <p className="font-label text-label-md text-light-primary">
                          Verificando cuenta con Google...
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="w-full rounded-lg bg-light-surface-container border border-brand-amber px-gutter-md py-gutter-sm font-label text-label-md text-light-on-secondary-container">
                      Configura <code>VITE_GOOGLE_CLIENT_ID</code> para activar Google Sign-In.
                    </div>
                  )}

                  {errorLogin && (
                    <p
                      role="alert"
                      className="w-full rounded-lg bg-light-error/10 border border-light-error/30 px-gutter-md py-gutter-sm font-label text-label-md text-light-error"
                    >
                      {errorLogin}
                    </p>
                  )}
                </article>
              </div>

              <footer className="text-center">
                <p className="inline-flex items-center justify-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
                  <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                    verified_user
                  </span>
                  <span>Sin usuario ni contraseña</span>
                </p>
              </footer>
            </div>

            {/* ==================== PASO 2: CLAVE DE RESERVA ==================== */}
            <div
              aria-hidden={!pasoClave}
              className={`w-1/2 shrink-0 h-full flex flex-col justify-between px-gutter-md py-gutter-lg sm:px-section sm:py-gutter-xl text-center transition-opacity duration-300 ${
                pasoClave ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              {/* Barra superior de contexto: Volver + correo conectado */}
              <div className="h-9 flex flex-wrap items-center justify-between gap-gutter-sm">
                <button
                  type="button"
                  tabIndex={pasoClave ? 0 : -1}
                  onClick={handleVolverLogin}
                  className="inline-flex items-center gap-gutter-xs rounded-full px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Volver</span>
                </button>

                {usuario && (
                  <div className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container px-gutter-md py-gutter-xs max-w-[230px]">
                    <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-body-sm text-light-on-secondary-container truncate">
                      {usuario.correo}
                    </span>
                  </div>
                )}
              </div>

              {/* Formulario centrado */}
              <div className="flex flex-col items-center my-auto py-gutter-sm">
                <div className="mb-gutter-md">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-brand-gold shadow-lg ring-4 ring-light-surface-container flex items-center justify-center">
                    <img
                      src="/images/logo-framonpadel.jpg"
                      alt="Logo oficial de FramonPadel"
                      className="w-full h-full object-cover object-top scale-105"
                    />
                  </div>
                </div>

                <header className="mb-gutter-lg flex flex-col items-center gap-gutter-xs">
                  <h1 className="font-headline text-display-lg-mobile sm:text-headline-lg text-light-on-surface tracking-tight text-balance">
                    Introducir Clave de Reserva
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-sm text-pretty">
                    Introduce el código de acceso para reservar pista en Cabeza de Framontanos
                  </p>
                </header>

                <article className="w-full max-w-sm rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md sm:p-gutter-lg shadow-sm text-left">
                  <form className="flex flex-col gap-gutter-md" onSubmit={handleClaveSubmit}>
                    <div className="flex flex-col gap-gutter-xs">
                      <label
                        htmlFor="clave-reserva"
                        className="font-label text-label-md text-light-on-surface"
                      >
                        Clave de reserva
                      </label>

                      <div className="relative flex items-center">
                        <span
                          className="material-symbols-outlined text-title-lg text-light-primary absolute left-gutter-md pointer-events-none"
                          aria-hidden="true"
                        >
                          vpn_key
                        </span>
                        <input
                          id="clave-reserva"
                          name="clave-reserva"
                          type="text"
                          tabIndex={pasoClave ? 0 : -1}
                          value={clave}
                          onChange={(e) => setClave(e.target.value)}
                          required
                          autoComplete="off"
                          placeholder={`Ej. ${CLAVE_RESERVA_PROVISIONAL}`}
                          className="w-full rounded-full bg-light-surface-container-lowest border-2 border-light-outline-variant pl-section pr-gutter-md py-gutter-sm font-mono text-title-md text-light-on-surface placeholder:text-light-outline focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold transition-colors duration-state-change ease-state-change"
                        />
                      </div>
                    </div>

                    {errorClave && (
                      <p
                        role="alert"
                        className="rounded-lg bg-light-error/10 border border-light-error/30 px-gutter-md py-gutter-xs font-label text-label-md text-light-error"
                      >
                        {errorClave}
                      </p>
                    )}

                    <button
                      type="submit"
                      tabIndex={pasoClave ? 0 : -1}
                      className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-gold px-gutter-lg sm:px-gutter-xl py-gutter-md text-brand-espresso shadow-md hover:bg-brand-amber focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-all duration-state-change ease-state-change cursor-pointer"
                    >
                      <span className="font-label text-label-lg">Validar clave y entrar</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </form>
                </article>
              </div>

              <footer className="text-center">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  ¿No tienes clave? Solicítala al responsable de la pista.
                </p>
              </footer>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
