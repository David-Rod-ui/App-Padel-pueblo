/**
 * Cabecera superior compartida (Shared Shell) del diseño Google Stitch:
 * - Izquierda: Logo oficial de FramonPadel + botón hamburguesa con bocadillo de navegación.
 * - Perfil de usuario clicable: al pulsar sobre el nombre y correo se despliega un popover
 *   contextual con la opción de "Cerrar sesión".
 */
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export type VistaApp = 'calendario' | 'mis-reservas' | 'normas';

interface AppHeaderProps {
  vistaActual: VistaApp;
  onCambiarVista: (vista: VistaApp) => void;
}

function obtenerIniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'FP';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

export function AppHeader({ vistaActual, onCambiarVista }: AppHeaderProps) {
  const { usuario, cerrarSesion } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [perfilAbierto, setPerfilAbierto] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const perfilContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuAbierto &&
        menuContainerRef.current &&
        !menuContainerRef.current.contains(target)
      ) {
        setMenuAbierto(false);
      }
      if (
        perfilAbierto &&
        perfilContainerRef.current &&
        !perfilContainerRef.current.contains(target)
      ) {
        setPerfilAbierto(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuAbierto(false);
        setPerfilAbierto(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuAbierto, perfilAbierto]);

  const seleccionarOpcion = (vista: VistaApp) => {
    onCambiarVista(vista);
    setMenuAbierto(false);
  };

  return (
    <header className="relative z-20 shrink-0 w-full px-3 md:px-gutter-xl safe-top pb-2 md:pb-gutter-sm flex items-center md:items-start justify-between gap-2 md:gap-gutter-md">
      {/* Izquierda: En móvil menú + logo compactos en una fila; en escritorio logo + menú debajo */}
      <div
        ref={menuContainerRef}
        className="flex flex-row-reverse md:flex-col items-center md:items-start gap-2 md:gap-gutter-sm relative"
      >
        <button
          type="button"
          onClick={() => seleccionarOpcion('calendario')}
          className="flex items-center gap-2 md:gap-gutter-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-lg cursor-pointer"
        >
          <div className="w-9 h-9 md:w-12 md:h-12 rounded-lg overflow-hidden bg-brand-gold shadow-md ring-2 ring-light-surface-container flex items-center justify-center shrink-0">
            <img
              src="/images/logo-framonpadel.jpg"
              alt="Logo oficial de FramonPadel"
              className="w-full h-full object-cover object-top scale-105"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md md:text-title-lg text-light-on-surface leading-tight">
              FramonPadel
            </span>
            <span className="font-body text-label-sm md:text-body-sm text-light-on-surface-variant hidden sm:block">
              Cabeza de Framontanos
            </span>
          </div>
        </button>

        {/* Botón hamburguesa */}
        <button
          type="button"
          aria-label="Abrir menú"
          aria-expanded={menuAbierto}
          onClick={(e) => {
            e.stopPropagation();
            setPerfilAbierto(false);
            setMenuAbierto((prev) => !prev);
          }}
          className="inline-flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface shadow-sm hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {menuAbierto ? 'close' : 'menu'}
          </span>
        </button>

        {/* Bocadillo / Popover del menú principal (sin Cerrar sesión) */}
        {menuAbierto && (
          <nav
            aria-label="Menú principal"
            className="popover-enter absolute top-full left-0 mt-gutter-sm w-64 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl p-gutter-xs z-30"
          >
            <div
              aria-hidden="true"
              className="absolute -top-2 left-4 w-4 h-4 rotate-45 bg-light-surface-container-lowest border-l border-t border-light-outline-variant"
            />

            <div className="relative z-10 flex flex-col gap-gutter-xs">
              <button
                type="button"
                onClick={() => seleccionarOpcion('calendario')}
                className={`w-full flex items-center gap-gutter-sm rounded-lg px-gutter-md py-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer ${
                  vistaActual === 'calendario'
                    ? 'active-selectable bg-light-surface-container text-light-on-secondary-container'
                    : 'text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  calendar_month
                </span>
                <span className="font-label text-label-md">Calendario de reservas</span>
              </button>

              <button
                type="button"
                onClick={() => seleccionarOpcion('mis-reservas')}
                className={`w-full flex items-center gap-gutter-sm rounded-lg px-gutter-md py-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer ${
                  vistaActual === 'mis-reservas'
                    ? 'active-selectable bg-light-surface-container text-light-on-secondary-container'
                    : 'text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  event_note
                </span>
                <span className="font-label text-label-md">Mis reservas</span>
              </button>

              <button
                type="button"
                onClick={() => seleccionarOpcion('normas')}
                className={`w-full flex items-center gap-gutter-sm rounded-lg px-gutter-md py-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer ${
                  vistaActual === 'normas'
                    ? 'active-selectable bg-light-surface-container text-light-on-secondary-container'
                    : 'text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  info
                </span>
                <span className="font-label text-label-md">Normas e información</span>
              </button>
            </div>
          </nav>
        )}
      </div>

      {/* Bloque interactivo de perfil del usuario (nombre + correo) con menú de Cerrar sesión */}
      {usuario && (
        <div ref={perfilContainerRef} className="relative shrink-0">
          <button
            type="button"
            aria-label="Opciones de cuenta"
            aria-expanded={perfilAbierto}
            onClick={(e) => {
              e.stopPropagation();
              setMenuAbierto(false);
              setPerfilAbierto((prev) => !prev);
            }}
            className={`inline-flex items-center gap-gutter-sm rounded-full bg-light-surface-container-lowest border pl-gutter-xs pr-gutter-md py-gutter-xs shadow-sm hover:bg-light-surface-container-low hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer ${
              perfilAbierto
                ? 'border-brand-gold ring-2 ring-brand-gold/30'
                : 'border-light-outline-variant'
            }`}
          >
            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-full bg-brand-gold text-brand-espresso font-headline text-label-lg flex items-center justify-center shrink-0"
            >
              {obtenerIniciales(usuario.nombre)}
            </div>
            <div className="flex flex-col text-left">
              <span className="font-label text-label-md text-light-on-surface leading-tight">
                {usuario.nombre}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant hidden sm:block">
                {usuario.correo}
              </span>
            </div>
            <span
              className={`material-symbols-outlined text-title-md text-light-on-surface-variant transition-transform duration-state-change ${
                perfilAbierto ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            >
              expand_more
            </span>
          </button>

          {/* Popover contextual con Cerrar sesión */}
          {perfilAbierto && (
            <div
              role="menu"
              aria-label="Menú de usuario"
              className="popover-enter absolute top-full right-0 mt-gutter-sm w-60 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl p-gutter-xs z-30"
            >
              <div
                aria-hidden="true"
                className="absolute -top-2 right-6 w-4 h-4 rotate-45 bg-light-surface-container-lowest border-l border-t border-light-outline-variant"
              />

              <div className="relative z-10 flex flex-col gap-gutter-xs">
                <div className="px-gutter-md py-gutter-xs border-b border-light-outline-variant sm:hidden">
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {usuario.correo}
                  </p>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setPerfilAbierto(false);
                    cerrarSesion();
                  }}
                  className="w-full flex items-center gap-gutter-sm rounded-lg px-gutter-md py-gutter-sm text-left text-light-error hover:bg-light-error/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                    logout
                  </span>
                  <span className="font-label text-label-md">Cerrar sesión</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
