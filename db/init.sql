-- ============================================================================
-- Esquema inicial de base de datos PostgreSQL 16 - Reserva Pista de Pádel
-- Este script se ejecuta automáticamente la primera vez que se crea el volumen
-- de datos `pgdata` en el contenedor `padel_postgres`.
-- ============================================================================

-- Tabla de usuarios registrados mediante Google Sign-In.
-- Cada vecino se identifica de forma única por su correo electrónico.
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,                          -- Identificador autoincremental único
    correo VARCHAR(150) UNIQUE NOT NULL,            -- Correo de Google (clave natural única)
    nombre VARCHAR(100) NOT NULL,                   -- Nombre visible del vecino
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- Fecha y hora del primer acceso
);

-- Tabla de reservas de la pista municipal de pádel (pista única).
-- La restricción UNIQUE (fecha, hora) garantiza a nivel de base de datos que
-- nunca puedan existir dos reservas simultáneas para el mismo tramo horario.
CREATE TABLE IF NOT EXISTS reservas (
    id SERIAL PRIMARY KEY,                          -- Identificador único de la reserva
    usuario_id INT NOT NULL,                        -- Referencia al usuario que reservó
    fecha DATE NOT NULL,                            -- Día de la reserva (YYYY-MM-DD)
    hora TIME NOT NULL,                             -- Hora de inicio del tramo (HH:MM)
    CONSTRAINT fk_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,                          -- Si se elimina el usuario, se borran sus reservas
    CONSTRAINT reserva_unica UNIQUE (fecha, hora)   -- Evita reservas dobles por concurrencia (SQLState 23505)
);

-- Índices para acelerar las consultas más frecuentes (disponibilidad por fecha y reservas por usuario)
CREATE INDEX IF NOT EXISTS idx_reservas_fecha ON reservas (fecha);
CREATE INDEX IF NOT EXISTS idx_reservas_usuario_id ON reservas (usuario_id);
