-- Base de datos principal del sistema.
CREATE DATABASE IF NOT EXISTS sistema_mantenimiento
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sistema_mantenimiento;

-- Usuarios que pueden iniciar sesion en el sistema.
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(160) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,
  rol ENUM('administrador', 'supervisor', 'tecnico') NOT NULL DEFAULT 'supervisor',
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tecnicos internos o externos responsables de mantenimientos.
CREATE TABLE IF NOT EXISTS tecnicos (
  id_tecnico INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  especialidad VARCHAR(120) NOT NULL,
  telefono VARCHAR(30),
  correo VARCHAR(160),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Equipos registrados dentro de la empresa.
CREATE TABLE IF NOT EXISTS equipos (
  id_equipo INT AUTO_INCREMENT PRIMARY KEY,
  codigo_inventario VARCHAR(80) NOT NULL UNIQUE,
  nombre VARCHAR(140) NOT NULL,
  marca VARCHAR(100),
  modelo VARCHAR(100),
  numero_serie VARCHAR(120),
  ubicacion VARCHAR(160),
  estado ENUM('Disponible', 'En mantenimiento', 'Reparado', 'Fuera de servicio') NOT NULL DEFAULT 'Disponible',
  observaciones TEXT,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Mantenimientos preventivos, correctivos y predictivos.
CREATE TABLE IF NOT EXISTS mantenimientos (
  id_mantenimiento INT AUTO_INCREMENT PRIMARY KEY,
  id_equipo INT NOT NULL,
  id_tecnico INT,
  tipo ENUM('preventivo', 'correctivo', 'predictivo') NOT NULL,
  estado ENUM('Pendiente', 'Asignado', 'En proceso', 'Finalizado', 'Cerrado', 'Cancelado') NOT NULL DEFAULT 'Pendiente',
  descripcion TEXT NOT NULL,
  falla_reportada TEXT,
  observaciones TEXT,
  fecha_programada DATETIME NOT NULL,
  fecha_inicio DATETIME,
  fecha_finalizacion DATETIME,
  creado_por INT,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_mantenimiento_equipo FOREIGN KEY (id_equipo) REFERENCES equipos(id_equipo),
  CONSTRAINT fk_mantenimiento_tecnico FOREIGN KEY (id_tecnico) REFERENCES tecnicos(id_tecnico),
  CONSTRAINT fk_mantenimiento_usuario FOREIGN KEY (creado_por) REFERENCES usuarios(id_usuario)
);

-- Historial auditable de cambios y trabajos realizados.
CREATE TABLE IF NOT EXISTS historial_mantenimientos (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  id_mantenimiento INT NOT NULL,
  estado_anterior VARCHAR(40),
  estado_nuevo VARCHAR(40),
  comentario TEXT,
  registrado_por INT,
  registrado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_historial_mantenimiento FOREIGN KEY (id_mantenimiento) REFERENCES mantenimientos(id_mantenimiento) ON DELETE CASCADE,
  CONSTRAINT fk_historial_usuario FOREIGN KEY (registrado_por) REFERENCES usuarios(id_usuario)
);

-- Notificaciones enviadas o pendientes de envio por correo.
CREATE TABLE IF NOT EXISTS notificaciones (
  id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
  id_mantenimiento INT,
  id_remitente INT,
  id_destinatario INT,
  id_notificacion_respuesta INT,
  remitente VARCHAR(160),
  destinatario VARCHAR(160) NOT NULL,
  asunto VARCHAR(180) NOT NULL,
  mensaje TEXT NOT NULL,
  estado ENUM('pendiente', 'enviada', 'error') NOT NULL DEFAULT 'pendiente',
  leida BOOLEAN NOT NULL DEFAULT FALSE,
  error_envio TEXT,
  creada_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  leida_en DATETIME,
  enviada_en DATETIME,
  CONSTRAINT fk_notificacion_mantenimiento FOREIGN KEY (id_mantenimiento) REFERENCES mantenimientos(id_mantenimiento) ON DELETE SET NULL,
  CONSTRAINT fk_notificacion_remitente FOREIGN KEY (id_remitente) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
  CONSTRAINT fk_notificacion_destinatario FOREIGN KEY (id_destinatario) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
  CONSTRAINT fk_notificacion_respuesta FOREIGN KEY (id_notificacion_respuesta) REFERENCES notificaciones(id_notificacion) ON DELETE SET NULL
);

-- Indices para consultas frecuentes.
CREATE INDEX idx_mantenimientos_estado ON mantenimientos(estado);
CREATE INDEX idx_mantenimientos_fecha ON mantenimientos(fecha_programada);
CREATE INDEX idx_equipos_estado ON equipos(estado);

