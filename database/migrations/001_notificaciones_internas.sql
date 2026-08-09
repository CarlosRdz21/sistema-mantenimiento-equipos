USE sistema_mantenimiento;

-- Agrega datos para mensajeria interna entre usuarios sin borrar notificaciones existentes.
SET @sql = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'id_remitente') = 0,
  'ALTER TABLE notificaciones ADD COLUMN id_remitente INT NULL AFTER id_mantenimiento',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'id_destinatario') = 0,
  'ALTER TABLE notificaciones ADD COLUMN id_destinatario INT NULL AFTER id_remitente',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'id_notificacion_respuesta') = 0,
  'ALTER TABLE notificaciones ADD COLUMN id_notificacion_respuesta INT NULL AFTER id_destinatario',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'remitente') = 0,
  'ALTER TABLE notificaciones ADD COLUMN remitente VARCHAR(160) NULL AFTER id_notificacion_respuesta',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'leida') = 0,
  'ALTER TABLE notificaciones ADD COLUMN leida BOOLEAN NOT NULL DEFAULT FALSE AFTER estado',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'leida_en') = 0,
  'ALTER TABLE notificaciones ADD COLUMN leida_en DATETIME NULL AFTER creada_en',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE notificaciones n
LEFT JOIN usuarios u ON u.correo = n.destinatario
SET n.id_destinatario = u.id_usuario
WHERE n.id_destinatario IS NULL;

