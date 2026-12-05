/**
 * Contexto global de autenticación y validación de clave provisional de FramonPadel.
 */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  esClaveReservaValida,
  guardarClaveValidada,
  obtenerClaveValidada,
} from '../config/provisionalAuth';
import { api, getStoredToken, setStoredToken } from '../services/api';
import { Usuario } from '../types';

interface AuthContextValue {
  usuario: Usuario | null;
  cargandoAuth: boolean;
  claveValidada: boolean;
  iniciarSesionGoogle: (idToken: string) => Promise<void>;
  validarClaveReserva: (clave: string) => boolean;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargandoAuth, setCargandoAuth] = useState(true);
  const [claveValidada, setClaveValidada] = useState<boolean>(() =>
    obtenerClaveValidada()
  );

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
        setStoredToken(null);
        setUsuario(null);
      })
      .finally(() => setCargandoAuth(false));
  }, []);

  const iniciarSesionGoogle = useCallback(async (idToken: string) => {
    const res = await api.loginConGoogle(idToken);
    setStoredToken(res.token);
    setUsuario(res.usuario);
  }, []);

  const validarClaveReserva = useCallback((clave: string): boolean => {
    const valida = esClaveReservaValida(clave);
    if (valida) {
      guardarClaveValidada(true);
      setClaveValidada(true);
    }
    return valida;
  }, []);

  const cerrarSesion = useCallback(() => {
    setStoredToken(null);
    guardarClaveValidada(false);
    setClaveValidada(false);
    setUsuario(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargandoAuth,
        claveValidada,
        iniciarSesionGoogle,
        validarClaveReserva,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return ctx;
}
