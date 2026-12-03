/**
 * Barra superior de navegación (Navbar).
 * Muestra el título de la pista municipal y, a la derecha:
 * - El botón oficial de Google Sign-In si el usuario no ha iniciado sesión.
 * - El nombre, correo y botón de "Salir" si el usuario ya está autenticado.
 */
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { LogOut, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  googleConfigurado: boolean;
  onAuthError: (mensaje: string) => void;
  onAuthSuccess: (mensaje: string) => void;
}

export function Navbar({
  googleConfigurado,
  onAuthError,
  onAuthSuccess,
}: NavbarProps) {
  const { usuario, iniciarSesionGoogle, cerrarSesion } = useAuth();

  // Callback que ejecuta el SDK de Google tras autenticar al usuario en la ventana emergente
  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) {
      onAuthError('No se recibió el token de Google. Inténtalo de nuevo.');
      return;
    }
    try {
      await iniciarSesionGoogle(response.credential);
      onAuthSuccess('Sesión iniciada correctamente.');
    } catch (error) {
      onAuthError(
        error instanceof Error
          ? error.message
          : 'Error al iniciar sesión con Google.'
      );
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Identidad visual de la aplicación */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Pista Municipal de Pádel
            </h1>
            <p className="text-xs text-slate-500">
              Reserva tu pista online en segundos
            </p>
          </div>
        </div>

        {/* Zona de sesión de usuario */}
        <div className="flex items-center gap-3">
          {usuario ? (
            <>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-800">
                  {usuario.nombre}
                </p>
                <p className="text-xs text-slate-500">{usuario.correo}</p>
              </div>
              <button
                type="button"
                onClick={cerrarSesion}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </>
          ) : googleConfigurado ? (
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() =>
                onAuthError('No se pudo completar el inicio de sesión con Google.')
              }
              text="signin_with"
              shape="rectangular"
              locale="es"
            />
          ) : (
            <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
              Configura VITE_GOOGLE_CLIENT_ID
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
