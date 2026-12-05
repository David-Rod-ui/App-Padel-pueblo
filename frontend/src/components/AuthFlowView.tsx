/**
 * Flujo unificado de acceso — Diseño Google Stitch (FramonPadel).
 *
 * Estructura responsive:
 * - Móvil (< 768px): viewport bloqueado en `100dvh` sin scroll global (`flex flex-col`).
 *   La imagen de portada ocupa el espacio flexible superior (`flex-1 min-h-0`) con encuadre
 *   obligatorio `object-cover object-top` para que la iglesia superior nunca se corte,
 *   fundiéndose solo por su borde inferior hacia el bloque compacto de acceso/clave.
 * - Escritorio (>= 768px): tarjeta dividida elevada (`max-w-5xl lg:h-[600px]`) con onda SVG
 *   y transición deslizante `slide-left` entre Inicio de Sesión y Clave de Reserva.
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
    <main className="h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col md:min-h-screen md:h-auto md:max-h-none md:items-center md:justify-center p-0 md:p-gutter-xl relative">
      <StitchBackdrop />

      {/* Marco exterior único: pantalla completa en móvil (100dvh) y tarjeta dividida fija en escritorio */}
      <section
        aria-label={pasoClave ? 'Introducir Clave de Reserva' : 'Acceso con Google'}
        className="view-enter relative z-10 flex-1 min-h-0 flex flex-col w-full bg-light-surface-container-lowest shadow-2xl overflow-hidden md:flex-none md:max-w-5xl md:rounded-xl md:grid md:grid-cols-12 md:h-[600px]"
      >
        {/* Imagen de portada: en móvil ocupa ~52dvh con object-top para mantener la iglesia siempre visible */}
        <div className="relative h-[58dvh] shrink-0 md:h-auto md:min-h-full md:col-span-6 bg-brand-gold overflow-hidden">
          <img
            src="/images/portada.jpg"
            alt="Iglesia y casas tradicionales del pueblo de Cabeza de Framontanos bajo el sol"
            className="w-full h-full object-cover object-top"
          />

          {/* Degradado suave únicamente en el borde inferior para móvil (no oscurece la iglesia superior) */}
          <div
            aria-hidden="true"
            className="md:hidden pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-light-surface-container-lowest via-light-surface-container-lowest/45 to-transparent"
          />

          {/* Onda vertical en escritorio */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 600"
            preserveAspectRatio="none"
            className="hidden md:block absolute inset-y-0 -right-px w-24 h-full text-light-surface-container-lowest pointer-events-none"
          >
            <path
              d="M100,0 L100,600 L18,600 C55,480 -10,360 35,230 C72,120 42,40 12,0 Z"
              fill="currentColor"
            />
          </svg>

          {/* Onda horizontal sutil en móvil */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 40"
            preserveAspectRatio="none"
            className="md:hidden absolute inset-x-0 -bottom-px w-full h-5 text-light-surface-container-lowest pointer-events-none"
          >
            <path
              d="M0,40 L600,40 L600,10 C450,36 250,-4 0,24 Z"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* Bloque inferior protagonista en móvil (flex-1 min-h-0) / panel derecho en escritorio con slide-left */}
        <div className="flex-1 min-h-0 md:col-span-6 bg-light-surface-container-lowest relative overflow-x-hidden md:h-full">
          <div
            className={`flex w-[200%] h-full transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] will-change-transform ${
              pasoClave ? '-translate-x-1/2' : 'translate-x-0'
            }`}
          >
            {/* ==================== PASO 1: INICIO DE SESIÓN ==================== */}
            <div
              aria-hidden={pasoClave}
              className={`w-1/2 shrink-0 h-full flex flex-col justify-between px-4 py-2.5 safe-bottom md:px-section md:py-gutter-xl text-center transition-opacity duration-300 ${
                pasoClave ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <div className="hidden md:flex h-9 items-center justify-center">
                <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface-variant">
                  Paso 1 de 2 · Identificación
                </span>
              </div>

              <div className="flex flex-col items-center my-auto gap-2.5 md:gap-0 md:py-gutter-sm">
                {/* Logo proporcionado para la mitad inferior en móvil */}
                <div className="md:mb-gutter-md flex flex-col items-center">
                  <div className="w-16 h-16 md:w-28 md:h-28 rounded-xl overflow-hidden bg-brand-gold shadow-lg ring-4 ring-light-surface-container flex items-center justify-center">
                    <img
                      src="/images/logo-framonpadel.jpg"
                      alt="Logo oficial de FramonPadel"
                      className="w-full h-full object-cover object-top scale-105"
                    />
                  </div>
                </div>

                {/* Título de bienvenida */}
                <header className="md:mb-gutter-lg flex flex-col items-center gap-1.5">
                  <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface tracking-tight text-balance">
                    Bienvenido a FramonPadel
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-xs md:max-w-sm text-pretty">
                    Pista de pádel de Cabeza de Framontanos
                  </p>
                </header>

                {/* Caja destacada de acción con Google */}
                <article className="w-full max-w-sm rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 md:p-gutter-lg shadow-sm flex flex-col items-center gap-3 md:gap-gutter-md">
                  <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container px-3.5 py-1 font-label text-label-md text-light-on-secondary-container">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      bolt
                    </span>
                    <span>Acceso directo</span>
                  </span>

                  {googleConfigurado ? (
                    <div className="w-full flex flex-col items-center gap-2">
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
                        <p className="font-label text-label-sm md:text-label-md text-light-primary">
                          Verificando cuenta con Google...
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="w-full rounded-lg bg-light-surface-container border border-brand-amber px-3 py-2 font-label text-label-sm text-light-on-secondary-container">
                      Configura <code>VITE_GOOGLE_CLIENT_ID</code> para activar Google Sign-In.
                    </div>
                  )}

                  {errorLogin && (
                    <p
                      role="alert"
                      className="w-full rounded-lg bg-light-error/10 border border-light-error/30 px-3 py-1.5 font-label text-label-sm text-light-error"
                    >
                      {errorLogin}
                    </p>
                  )}
                </article>
              </div>

              <footer className="pt-2 md:pt-0 text-center">
                <p className="inline-flex items-center justify-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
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
              className={`w-1/2 shrink-0 h-full flex flex-col justify-between px-4 py-2.5 safe-bottom md:px-section md:py-gutter-xl text-center transition-opacity duration-300 ${
                pasoClave ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              {/* Barra superior de contexto: Volver + correo conectado */}
              <div className="flex items-center justify-between gap-2 md:h-9">
                <button
                  type="button"
                  tabIndex={pasoClave ? 0 : -1}
                  onClick={handleVolverLogin}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_back
                  </span>
                  <span>Volver</span>
                </button>

                {usuario && (
                  <div className="inline-flex items-center gap-1 rounded-full bg-light-surface-container px-3 py-1 max-w-[210px] md:max-w-[230px]">
                    <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-body-sm text-light-on-secondary-container truncate">
                      {usuario.correo}
                    </span>
                  </div>
                )}
              </div>

              {/* Formulario centrado en la mitad inferior en móvil */}
              <div className="flex flex-col items-center my-auto gap-2 md:gap-0 md:py-gutter-sm">
                <div className="hidden sm:block md:mb-gutter-md">
                  <div className="w-14 h-14 md:w-28 md:h-28 rounded-xl overflow-hidden bg-brand-gold shadow-lg ring-4 ring-light-surface-container flex items-center justify-center">
                    <img
                      src="/images/logo-framonpadel.jpg"
                      alt="Logo oficial de FramonPadel"
                      className="w-full h-full object-cover object-top scale-105"
                    />
                  </div>
                </div>

                <header className="md:mb-gutter-lg flex flex-col items-center gap-1">
                  <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface tracking-tight text-balance">
                    Clave de Reserva
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-xs md:max-w-sm text-pretty">
                    Introduce el código de acceso de Cabeza de Framontanos
                  </p>
                </header>

                <article className="w-full max-w-sm rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 md:p-gutter-lg shadow-sm text-left">
                  <form className="flex flex-col gap-3 md:gap-gutter-md" onSubmit={handleClaveSubmit}>
                    <div className="flex flex-col gap-1.5">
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
                          className="w-full rounded-full bg-light-surface-container-lowest border-2 border-light-outline-variant pl-section pr-gutter-md py-2.5 font-mono text-title-md text-light-on-surface placeholder:text-light-outline focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold transition-colors duration-state-change ease-state-change"
                        />
                      </div>
                    </div>

                    {errorClave && (
                      <p
                        role="alert"
                        className="rounded-lg bg-light-error/10 border border-light-error/30 px-3 py-1.5 font-label text-label-sm text-light-error"
                      >
                        {errorClave}
                      </p>
                    )}

                    <button
                      type="submit"
                      tabIndex={pasoClave ? 0 : -1}
                      className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-gold px-gutter-lg py-3 md:py-gutter-md text-brand-espresso shadow-md hover:bg-brand-amber focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-all duration-state-change ease-state-change cursor-pointer"
                    >
                      <span className="font-label text-label-lg">Validar clave y entrar</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </form>
                </article>
              </div>

              <footer className="pt-2 md:pt-0 text-center">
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
