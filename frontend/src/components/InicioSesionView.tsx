/**
 * Vista de Inicio de Sesión con Google — Diseño Google Stitch (FramonPadel).
 * Tarjeta dividida elevada con ilustración del pueblo de Cabeza de Framontanos,
 * onda orgánica SVG y acceso directo mediante Google Sign-In.
 */
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { StitchBackdrop } from './StitchBackdrop';

interface InicioSesionViewProps {
  googleConfigurado: boolean;
}

export function InicioSesionView({ googleConfigurado }: InicioSesionViewProps) {
  const { iniciarSesionGoogle } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autenticando, setAutenticando] = useState(false);

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) {
      setErrorMsg('No se recibió el token de Google. Inténtalo de nuevo.');
      return;
    }

    setErrorMsg(null);
    setAutenticando(true);
    try {
      await iniciarSesionGoogle(response.credential);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar sesión con Google.'
      );
    } finally {
      setAutenticando(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-gutter-md sm:p-gutter-xl relative overflow-hidden">
      <StitchBackdrop />

      {/* Tarjeta principal dividida */}
      <section
        aria-label="Acceso con Google"
        className="relative z-10 w-full max-w-5xl rounded-xl bg-light-surface-container-lowest shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]"
      >
        {/* Panel izquierdo: Ilustración del pueblo + divisores de onda SVG */}
        <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-full bg-brand-gold overflow-hidden">
          <img
            src="/images/pueblo-framonpadel.jpg"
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

        {/* Panel derecho: Logo + Google Sign-In */}
        <div className="lg:col-span-6 bg-light-surface-container-lowest flex flex-col items-center justify-center px-gutter-md py-gutter-xl sm:px-section sm:py-section text-center">
          {/* Logo oficial */}
          <div className="mb-gutter-lg flex flex-col items-center">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-brand-gold shadow-lg ring-4 ring-light-surface-container flex items-center justify-center">
              <img
                src="/images/logo-framonpadel.jpg"
                alt="Logo oficial de FramonPadel"
                className="w-full h-full object-cover object-top scale-105"
              />
            </div>
          </div>

          {/* Título de bienvenida */}
          <header className="mb-gutter-xl flex flex-col items-center gap-gutter-xs">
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
                <div className="rounded-full border-2 border-brand-gold bg-light-surface-container-lowest p-1 shadow-md">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() =>
                      setErrorMsg('No se pudo completar el inicio de sesión con Google.')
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

            {errorMsg && (
              <p
                role="alert"
                className="w-full rounded-lg bg-light-error/10 border border-light-error/30 px-gutter-md py-gutter-sm font-label text-label-md text-light-error"
              >
                {errorMsg}
              </p>
            )}

            <p className="inline-flex items-center justify-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                verified_user
              </span>
              <span>Sin usuario ni contraseña</span>
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
