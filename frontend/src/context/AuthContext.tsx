/**
 * Contexto global de autenticación de React.
 * Mantiene el estado del usuario conectado, restaura la sesión al recargar la página
 * si existe un JWT válido en `localStorage` y expone `iniciarSesionGoogle` y `cerrarSesion`.
 */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../services/api';
import { Usuario } from '../types';

interface AuthContextValue {
  usuario: Usuario | null;
  cargandoAuth: boolean;
  iniciarSesionGoogle: (idToken: string) => Promise<void>;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargandoAuth, setCargandoAuth] = useState(true);

  // Al arrancar la app, si hay un JWT almacenado verificamos su validez con GET /api/auth/me
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setCargandoAuth(false);
      return;
    }

    api
      .obtenerPerfil()
      .then((res) => setUsuario(res.usuario))
      .catch(() => {
        // Si el token caducó o es inválido, limpiamos la sesión local
        setStoredToken(null);
        setUsuario(null);
      })
      .finally(() => setCargandoAuth(false));
  }, []);

  // Intercambia el ID Token de Google por el JWT de nuestra API y guarda el usuario
  const iniciarSesionGoogle = useCallback(async (idToken: string) => {
    const res = await api.loginConGoogle(idToken);
    setStoredToken(res.token);
    setUsuario(res.usuario);
  }, []);

  // Cierra sesión eliminando el JWT del navegador
  const cerrarSesion = useCallback(() => {
    setStoredToken(null);
    setUsuario(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ usuario, cargandoAuth, iniciarSesionGoogle, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook personalizado para acceder cómodamente al estado de autenticación desde cualquier componente.
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return ctx;
}
