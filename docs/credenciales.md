# Credenciales y Accesos Locales — FramonPadel

## 1. Base de Datos (PostgreSQL 16)
- **URL JDBC** `jdbc:postgresql://localhost:5432/padel_pueblo`
- **Host:** `localhost` (dentro de Docker Compose: `db`)
- **Puerto:** `5432`
- **Base de datos:** `padel_pueblo`
- **Usuario:** `admin_padel`
- **Contraseña:** `padel_dev_password`
- **SSL:** `false`
- **Cadena de conexión (URI):**
  ```text
  postgresql://admin_padel:padel_dev_password@localhost:5432/padel_pueblo
  ```

---

## 2. Frontend (Acceso y Contraseña)

- **Dirección en local (Docker / Nginx):** http://localhost:8080
- **Dirección en local (Desarrollo Vite):** http://localhost:5173
- **Contraseña / Clave de reserva provisional (paso 2):** `FRAMON-2026`
  *(Configurable mediante la variable `VITE_CLAVE_RESERVA`; en el paso 1 requiere iniciar sesión con Google OAuth 2.0).*
