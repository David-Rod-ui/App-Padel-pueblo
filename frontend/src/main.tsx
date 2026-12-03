/**
 * Punto de entrada de la aplicación React.
 * Envuelve el árbol de componentes con:
 * - `GoogleOAuthProvider` (inicializa Google Sign-In con el Client ID configurado).
 * - `AuthProvider` (gestiona la sesión JWT del usuario en toda la app).
 */
import { GoogleOAuthProvider } from '@react-oauth/google';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './index.css';

// Client ID inyectado por Vite en tiempo de compilación desde .env / docker-compose.yml
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
        <App googleConfigurado={Boolean(googleClientId)} />
      </AuthProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
