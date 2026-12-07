# AGENTS.md — Normas del Proyecto FramonPadel

Este documento define las normas obligatorias que debe seguir cualquier agente de IA al trabajar en este repositorio (**FramonPadel — Reserva Pista Municipal de Pádel de Cabeza de Framontanos**).

---

## 1. Contexto y Estructura del Proyecto

Aplicación cliente-servidor desacoplada orquestada con `docker-compose.yml`:

- **`backend/`**: API REST *stateless* en **Java 21 + Spring Boot 3.3.5** (Maven, Spring Security, Spring Data JPA, JJWT, Google OAuth 2.0). Puerto `4000`.
- **`frontend/`**: SPA en **React 18 + TypeScript 5 + Vite 6 + Tailwind CSS 3**, servida por Nginx con proxy inverso `/api/` hacia `backend:4000`. Puerto `8080` (Docker) / `5173` (Vite dev).
- **`db/`**: Esquema inicial de **PostgreSQL 16** en `db/init.sql` (volumen persistente `pgdata`, puerto `5432`).
- **`documentacion/`**: Documentación técnica exhaustiva (`documentacion/index.html`).

---

## 2. Idioma y Comunicación

- **Español** para respuestas al usuario, comentarios en el código, textos visibles de la interfaz (UI) y documentación.
- **Inglés** únicamente para términos técnicos, identificadores propios de los frameworks/librerías y convenciones estándar del lenguaje.

---

## 3. Autonomía y Control de Cambios

- **Pedir confirmación explícita al usuario** antes de realizar cambios grandes, refactorizaciones amplias o decisiones arquitectónicas.
- Ante ambigüedades relevantes en requisitos o diseño, consultar antes de implementar.

---

## 4. Normas de Git

- **Nunca ejecutar `git commit` ni `git push`** de forma automática salvo petición explícita del usuario.

---

## 5. Normas de Backend (`backend/`)

- Respetar estrictamente la arquitectura en capas del paquete `com.padel.reservas`:
  `controller` -> `service` -> `repository` (apoyado en `entity`, `dto`, `config` y `exception`).
- Los controladores no deben contener lógica de negocio ni acceder directamente a repositorios.
- Utilizar **Java `record`** para todos los DTOs de entrada y salida.

---

## 6. Normas de Frontend (`frontend/`)

- Mantener **TypeScript estricto** y evitar el uso de `any`.
- Centralizar todas las llamadas HTTP al backend en `frontend/src/services/api.ts`; no hacer peticiones `fetch`/`axios` dispersas desde componentes.

---

## 7. Base de Datos, Concurrencia y Reglas de Negocio (`db/`)

- Cualquier cambio en el esquema relacional debe reflejarse siempre en `db/init.sql`.
- **Nunca eliminar el volumen persistente `pgdata`**: está prohibido ejecutar `docker compose down -v` o comandos destructivos equivalentes sobre la base de datos.
- Respetar la restricción de unicidad `UNIQUE (fecha, hora)` en la tabla `reservas` y garantizar que los conflictos por concurrencia devuelvan **HTTP `409 Conflict`**.
- Trabajar siempre con la zona horaria **`Europe/Madrid`** para validar turnos pasados y hora local.
- Respetar los parámetros de tramos horarios configurables mediante variables de entorno (`.env`): `SLOT_DURATION_MINUTES`, `OPENING_TIME`, `CLOSING_TIME` y `TIMEZONE`, sin hardcodear horarios fijos en la lógica.

---

## 8. Verificación Obligatoria Antes de Finalizar

Tras cualquier cambio relevante, verificar que el proyecto compila sin errores antes de dar la tarea por terminada:

- **Backend** (desde `backend/`):
  ```bash
  mvn compile
  ```
  *(o `mvn package -DskipTests` si se requiere validar el empaquetado completo).*
- **Frontend** (desde `frontend/`):
  ```bash
  npm run build
  ```
  *(ejecuta `tsc && vite build` para validar tipos TypeScript y generación del bundle).*
