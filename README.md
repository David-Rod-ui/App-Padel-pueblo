# FramonPadel — Reserva Pista Municipal de Pádel (Cabeza de Framontanos)

Aplicación web (preparada para futura app nativa Android) para la gestión y reserva de la pista municipal de pádel de **Cabeza de Framontanos**, construida con arquitectura cliente-servidor desacoplada, API REST JSON *stateless* en **Java 21 + Spring Boot 3**, autenticación con **Google Sign-In (OAuth 2.0 / OIDC)** + JWT y persistencia exclusiva en **PostgreSQL 16**.

> La documentación técnica exhaustiva (arquitectura, flujo de datos, seguridad, concurrencia, hotspots y deuda técnica) está disponible en [`documentacion/index.html`](./documentacion/index.html).

---

## Arquitectura y Stack Tecnológico

El entorno se despliega mediante Docker Compose con **3 servicios desacoplados**:

| Servicio | Contenedor | Tecnología | Puerto | Estado |
| --- | --- | --- | --- | --- |
| **Base de datos** (`db/`) | `padel_postgres` | PostgreSQL 16 Alpine + `init.sql` | `5432` | *Stateful* (volumen `pgdata`) |
| **Backend API** (`backend/`) | `padel_backend` | Java 21 + Spring Boot 3.3.5 + Spring Security + Spring Data JPA + JJWT 0.12.6 + Google API Client 2.7.0 | `4000` | *Stateless* |
| **Frontend Web** (`frontend/`) | `padel_frontend` | React 18 + TypeScript 5 + Vite 6 + Tailwind CSS 3 + `@react-oauth/google` servido por Nginx 1.27 Alpine | `8080 -> 80` | *Stateless* |

### Aspectos clave de cada capa

- **Base de datos (`db/init.sql`)**: 2 tablas normalizadas (`usuarios` y `reservas`), índices por fecha y usuario, y restricción `CONSTRAINT reserva_unica UNIQUE (fecha, hora)` que garantiza a nivel de motor que nunca existan reservas dobles por concurrencia (`SQLState 23505` -> HTTP `409 Conflict`).
- **Backend (`backend/`)**: API REST *stateless* en Spring Boot 3 (`com.padel.reservas`) organizada en capas (`controller`, `service`, `repository`, `entity`, `dto`, `config`, `exception`). Usa Hibernate con `ddl-auto=validate`, `open-in-view=false` y consultas `JOIN FETCH` para evitar problemas N+1 y `LazyInitializationException`. Imagen Docker multi-etapa con JRE 21 Alpine optimizada para bajo consumo de RAM (`-Xmx350m -Xms128m -XX:+UseSerialGC`).
- **Frontend (`frontend/`)**: SPA responsive diseñada con estética **Google Stitch** para **FramonPadel** (en móvil bloqueada en `100dvh` sin scroll global; en escritorio tarjetas elevadas). Incluye flujo de acceso en dos pasos (**Inicio de sesión con Google** + **Clave de reserva provisional**), y 3 vistas principales: **Calendario**, **Mis reservas** y **Normas e información**. Servida por Nginx con proxy inverso `/api/` hacia `http://backend:4000/api/`.

---

## Estructura del Proyecto

```text
.
├── backend/                     # API REST Java 21 + Spring Boot 3 (Maven)
│   ├── Dockerfile               # Build multi-stage (Maven + Temurin 21 JRE Alpine)
│   ├── pom.xml                  # Dependencias Spring Boot, JPA, Security, JJWT, Google
│   └── src/main/
│       ├── java/com/padel/reservas/
│       │   ├── config/          # SecurityConfig, JwtAuthenticationFilter, UsuarioAutenticado
│       │   ├── controller/      # AuthController, ReservaController, HealthController
│       │   ├── dto/             # Records de entrada/salida JSON
│       │   ├── entity/          # Entidades JPA Usuario y Reserva
│       │   ├── exception/       # ApiException y GlobalExceptionHandler
│       │   ├── repository/      # UsuarioRepository y ReservaRepository (JOIN FETCH)
│       │   └── service/         # AuthService, JwtService, ReservaService
│       └── resources/
│           └── application.properties
├── db/
│   └── init.sql                 # Esquema inicial PostgreSQL 16 (usuarios, reservas, índices)
├── documentacion/
│   └── index.html               # Documentación técnica exhaustiva y auditoría (HTML autónomo)
├── frontend/                    # SPA React 18 + Vite 6 + TypeScript + Tailwind CSS
│   ├── Dockerfile               # Build multi-stage (Node 22 + Nginx 1.27 Alpine)
│   ├── nginx.conf               # Servidor SPA + proxy inverso /api/ -> backend:4000
│   ├── public/images/           # logo-framonpadel.jpg, portada.jpg
│   └── src/
│       ├── components/          # AppHeader, AuthFlowView, CalendarioView, ConfirmModal,
│       │                        # MisReservasView, NormasView, StitchBackdrop
│       ├── config/              # provisionalAuth.ts (clave provisional de acceso)
│       ├── context/             # AuthContext.tsx
│       ├── services/            # api.ts (cliente HTTP con Bearer JWT)
│       └── types/               # Tipos TypeScript compartidos
├── docker-compose.yml           # Orquestación de db, backend y frontend
├── .env.example                 # Plantilla de variables de entorno
└── README.md
```

---

## Puesta en Marcha Rápida (Docker Compose)

### 1. Crear el archivo `.env`

```bash
cp .env.example .env
```

### 2. Configurar Google Sign-In (OAuth 2.0)

1. Ve a [Google Cloud Console — Credenciales](https://console.cloud.google.com/apis/credentials).
2. Crea un **ID de cliente de OAuth 2.0** de tipo **Aplicación web**.
3. Añade en *Orígenes de JavaScript autorizados*:
   - `http://localhost:8080` (entorno Docker)
   - `http://localhost:5173` (desarrollo local con Vite)
4. Copia el Client ID en `GOOGLE_CLIENT_ID` dentro de `.env` y define un `JWT_SECRET` seguro (mínimo 32 caracteres).

### 3. Levantar todos los servicios

```bash
docker compose up -d --build
```

Accesos locales por defecto:

- **Aplicación web (Frontend)**: `http://localhost:8080`
- **Healthcheck Backend API**: `http://localhost:4000/api/health`
- **PostgreSQL (`padel_postgres`)**: `localhost:5432` (volumen persistente `pgdata`)

> **Importante:** Las variables `VITE_*` (como `VITE_GOOGLE_CLIENT_ID`) se incrustan en el bundle de React durante la compilación de Vite. Si cambias `GOOGLE_CLIENT_ID` en `.env`, debes reconstruir el contenedor del frontend con `docker compose up -d --build`.

> **Cuidado con los datos:** Para detener los contenedores sin perder reservas ni usuarios usa `docker compose down` (nunca `docker compose down -v`, ya que elimina el volumen `pgdata`).

---

## Variables de Entorno Principales

| Variable | Valor por defecto | Descripción |
| --- | --- | --- |
| `DB_NAME` / `DB_USER` / `DB_PASSWORD` | `padel_pueblo` / `admin_padel` / `padel_dev_password` | Credenciales de PostgreSQL 16 |
| `DB_PORT` | `5432` | Puerto expuesto de PostgreSQL |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://db:5432/padel_pueblo` | URL JDBC para el backend (permite apuntar a PostgreSQL gestionado como Supabase o Neon) |
| `BACKEND_PORT` | `4000` | Puerto HTTP del backend Spring Boot |
| `FRONTEND_PORT` | `8080` | Puerto HTTP de Nginx |
| `GOOGLE_CLIENT_ID` | *(obligatorio)* | Client ID de OAuth 2.0 de Google (inyectado también como `VITE_GOOGLE_CLIENT_ID` en frontend) |
| `JWT_SECRET` | *(obligatorio en producción)* | Secreto usado para derivar vía SHA-256 la clave HMAC-SHA256 de los JWT |
| `JWT_EXPIRATION_MS` | `604800000` | Duración del JWT en milisegundos (7 días por defecto) |
| `CORS_ORIGIN` | `http://localhost:8080,http://localhost:5173,...` | Lista separada por comas de orígenes CORS permitidos |
| `SLOT_DURATION_MINUTES` | `90` | Duración de cada tramo horario en minutos |
| `OPENING_TIME` / `CLOSING_TIME` | `09:00` / `22:30` | Horario de apertura y cierre diario de la pista |
| `TIMEZONE` | `Europe/Madrid` | Zona horaria para validar turnos pasados y hora local |
| `VITE_API_URL` | `/api` | URL base de la API usada por el frontend |
| `VITE_CLAVE_RESERVA` | `FRAMON-2026` | Clave provisional de acceso en el paso 2 del frontend |

---

## Tramos Horarios Configurables

Con la configuración por defecto (`09:00` a `22:30` en bloques de `90` minutos, zona `Europe/Madrid`), la pista ofrece **9 turnos diarios**:

`09:00` · `10:30` · `12:00` · `13:30` · `15:00` · `16:30` · `18:00` · `19:30` · `21:00`

---

## Flujo de Acceso y Funcionalidades del Frontend

1. **Inicio de sesión con Google**: valida el `idToken` en el backend (`POST /api/auth/google`), crea o actualiza el vecino en PostgreSQL y almacena el JWT en `localStorage['padel_jwt_token']`.
2. **Clave de reserva provisional**: tras el login con Google, el frontend solicita una clave de acceso local (por defecto `FRAMON-2026`, configurable con `VITE_CLAVE_RESERVA`) antes de mostrar el calendario. *(Mecanismo provisional en frontend pendiente de migración a validación en servidor).*
3. **Vistas principales**:
   - **Calendario (`CalendarioView`)**: selector de fecha, cuadrícula de tramos (`disponible`, `ocupada`, `pasada`), modal de confirmación (`ConfirmModal`) y cancelación directa de reservas propias.
   - **Mis reservas (`MisReservasView`)**: listado de reservas del usuario autenticado separando próximas y pasadas, con opción de cancelar reservas futuras.
   - **Normas e información (`NormasView`)**: normativa de uso de la pista de Cabeza de Framontanos e información práctica.

---

## API REST (Web y futura App Android)

Todos los endpoints intercambian JSON estándar y devuelven errores con formato uniforme `{"error": "..."}`. Las rutas protegidas requieren la cabecera `Authorization: Bearer <jwt>`.

| Método | Endpoint | Auth | Descripción |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Pública | Verifica el estado del servicio y conectividad real con PostgreSQL (`SELECT 1`). Devuelve `200` o `503`. |
| `POST` | `/api/auth/google` | Pública | Recibe `{ "idToken": "..." }` (o `{ "credential": "..." }`), verifica criptográficamente con Google, realiza upsert en `usuarios` y devuelve `{ token, usuario }`. |
| `GET` | `/api/auth/me` | JWT | Devuelve `{ usuario }` con el perfil del usuario autenticado. |
| `GET` | `/api/reservas/disponibilidad?fecha=YYYY-MM-DD` | JWT opcional | Devuelve los tramos del día (`disponible`, `ocupada`, `pasada`). Si se envía JWT, marca `esMia` y expone `reservaId` solo en reservas propias. |
| `GET` | `/api/reservas/mis-reservas` | JWT | Devuelve `{ reservas }` del usuario autenticado con `horaFin` y bandera `esPasada`. |
| `POST` | `/api/reservas` | JWT | Crea una reserva `{ "fecha": "YYYY-MM-DD", "hora": "HH:MM" }`. Devuelve `201 Created`, `400 Bad Request` (formato/tramo/pasado) o `409 Conflict` (ya reservada). |
| `DELETE` | `/api/reservas/{id}` | JWT | Cancela una reserva propia futura (`400` si ya pasó o id inválido, `403` si pertenece a otro vecino, `404` si no existe). |

---

## Desarrollo Local sin Docker

### Backend (Java 21 + Maven)

Requiere **JDK 21**, **Maven 3.9+** y una instancia de PostgreSQL 16 con `db/init.sql` ejecutado:

```bash
cd backend
mvn spring-boot:run
```

### Frontend (Node.js 22 + Vite)

```bash
cd frontend
npm install
npm run dev
```

Vite arranca en `http://localhost:5173` y proxifica automáticamente `/api` hacia `http://localhost:4000` (configurado en `frontend/vite.config.ts`).

---

## Despliegue en Producción (PostgreSQL gestionado)

El backend acepta directamente `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` y `SPRING_DATASOURCE_PASSWORD` para conectarse a PostgreSQL gestionado en la nube (**Supabase**, **Neon**, **Render**, etc., añadiendo `?sslmode=require` en la URL JDBC) sin cambios de código.
