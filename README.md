# Reserva Pista Municipal de Pádel

Aplicación web (preparada para futura app nativa Android) para la gestión y reserva de la pista municipal de pádel mediante arquitectura cliente-servidor desacoplada, API REST JSON *stateless*, autenticación con **Google Sign-In (OAuth 2.0 / OIDC)** + JWT y persistencia exclusiva en **PostgreSQL 16**.

## Arquitectura

- **Base de datos (`db/init.sql`)**: PostgreSQL 16 con 2 tablas normalizadas (`usuarios` y `reservas`) y restricción `UNIQUE (fecha, hora)` para evitar reservas dobles por concurrencia (`SQLState 23505` -> HTTP `409 Conflict`).
- **Backend (`backend/`)**: Node.js + Express + TypeScript con separación en capas (`routes`, `controllers`, `services`, `repositories`, `middlewares`, `utils`). Contenedor Docker completamente *stateless*.
- **Frontend (`frontend/`)**: React + Vite + TypeScript + Tailwind CSS + `@react-oauth/google`, servido en producción mediante Nginx *stateless* con proxy `/api` hacia el backend.

## Configuración inicial

1. Crea tu archivo `.env` a partir de la plantilla:

   ```bash
   cp .env.example .env
   ```

2. Configura **Google Sign-In (OAuth 2.0)** en [Google Cloud Console](https://console.cloud.google.com/apis/credentials):
   - Crea un ID de cliente OAuth 2.0 de tipo **Aplicación web**.
   - Añade como *Orígenes de JavaScript autorizados*:
     - `http://localhost:8080` (Docker)
     - `http://localhost:5173` (desarrollo local con Vite)
   - Copia el Client ID en `GOOGLE_CLIENT_ID` dentro de `.env`.
   - Define también un `JWT_SECRET` seguro.

3. Arranca todo el entorno con Docker Compose:

   ```bash
   docker compose up -d --build
   ```

   - Frontend web: `http://localhost:8080`
   - Backend API: `http://localhost:4000/api/health`
   - PostgreSQL (`padel_postgres`): puerto `5432` (volumen persistente `pgdata`)

## Tramos horarios configurables

Por defecto la pista funciona en bloques de **90 minutos** de **09:00 a 22:30** (`09:00`, `10:30`, `12:00`, `13:30`, `15:00`, `16:30`, `18:00`, `19:30`, `21:00`), configurables mediante variables de entorno:

- `SLOT_DURATION_MINUTES=90`
- `OPENING_TIME=09:00`
- `CLOSING_TIME=22:30`
- `TIMEZONE=Europe/Madrid`

## API REST (Web y futura App Android)

Todos los endpoints devuelven JSON estándar. Las rutas protegidas requieren cabecera `Authorization: Bearer <jwt>`.

| Método | Endpoint | Auth | Descripción |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Pública | Verifica el estado del servicio y conexión con PostgreSQL |
| `POST` | `/api/auth/google` | Pública | Recibe `{ "idToken": "<google_id_token>" }`, valida contra Google, hace upsert en `usuarios` y devuelve `{ token, usuario }` |
| `GET` | `/api/auth/me` | JWT | Devuelve el perfil del usuario autenticado |
| `GET` | `/api/reservas/disponibilidad?fecha=YYYY-MM-DD` | Opcional | Devuelve todos los tramos del día (`disponible`, `ocupada`, `pasada`) |
| `GET` | `/api/reservas/mis-reservas` | JWT | Lista las reservas del usuario autenticado |
| `POST` | `/api/reservas` | JWT | Crea una reserva `{ "fecha": "YYYY-MM-DD", "hora": "HH:MM" }`. Devuelve `201`, `400` (datos inválidos o pasado) o `409` (ya reservada) |
| `DELETE` | `/api/reservas/:id` | JWT | Cancela una reserva propia (`403` si pertenece a otro usuario, `404` si no existe) |

## Despliegue en producción (Supabase / Neon)

El backend admite `DATABASE_URL` y `DB_SSL=true` para conectarse directamente a PostgreSQL gestionado en la nube (Supabase, Neon, Render, etc.) sin cambios de código.
