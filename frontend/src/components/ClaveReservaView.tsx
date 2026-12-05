/**
 * Vista "Introducir Clave de Reserva" — Diseño Google Stitch (FramonPadel).
 * Valida la clave provisional de acceso en el frontend antes de abrir el calendario.
 */
import { FormEvent, useState } from 'react';
import { CLAVE_RESERVA_PROVISIONAL } from '../config/provisionalAuth';
import { useAuth } from '../context/AuthContext';
import { StitchBackdrop } from './StitchBackdrop';

export function ClaveReservaView() {
  const { usuario, validarClaveReserva, cerrarSesion } = useAuth();
  const [clave, setClave] = useState('');
  const [errorClave, setErrorClave] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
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

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-gutter-md sm:p-gutter-xl relative overflow-hidden">
      <StitchBackdrop />

      {/* Tarjeta principal dividida */}
      <section
        aria-label="Introducir Clave de Reserva"
        className="relative z-10 w-full max-w-5xl rounded-xl bg-light-surface-container-lowest shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]"
      >
        {/* Panel izquierdo: Ilustración del pueblo + divisores de onda SVG */}
        <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full bg-brand-gold overflow-hidden">
          <img
            src="/images/pueblo-framonpadel.jpg"
            alt="Casas tradicionales del pueblo de Cabeza de Framontanos bajo el sol"
            className="w-full h-full object-cover object-center"
          />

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

        {/* Panel derecho: Cuenta verificada + Formulario de clave */}
        <div className="lg:col-span-6 bg-light-surface-container-lowest flex flex-col justify-between px-gutter-md py-gutter-lg sm:px-section sm:py-gutter-xl">
          {/* Barra superior de contexto */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
            <button
              type="button"
              onClick={cerrarSesion}
              className="inline-flex items-center gap-gutter-xs rounded-full px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span>Volver</span>
            </button>

            {usuario && (
              <div className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container px-gutter-md py-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-body text-body-sm text-light-on-secondary-container">
                  {usuario.correo}
                </span>
              </div>
            )}
          </div>

          {/* Formulario centrado */}
          <div className="flex flex-col items-center text-center my-auto py-gutter-md">
            <div className="mb-gutter-md">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-brand-gold shadow-md ring-4 ring-light-surface-container flex items-center justify-center">
                <img
                  src="/images/logo-framonpadel.jpg"
                  alt="Logo oficial de FramonPadel"
                  className="w-full h-full object-cover object-top scale-105"
                />
              </div>
            </div>

            <header className="mb-gutter-lg flex flex-col items-center gap-gutter-xs">
              <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface tracking-tight text-balance">
                Introducir Clave de Reserva
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-sm text-pretty">
                Introduce el código de acceso para reservar pista en Cabeza de Framontanos
              </p>
            </header>

            <article className="w-full max-w-sm rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md sm:p-gutter-lg shadow-sm text-left">
              <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit}>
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

          <footer className="mt-gutter-lg text-center">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              ¿No tienes clave? Solicítala al responsable de la pista.
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}
