-- Migracion compatible con Hostinger/phpMyAdmin.
-- Antes de ejecutar, selecciona la base de datos creada en Hostinger.

-- Si la tabla fue creada con detalle_error, se renombra a error_envio.
SET @sql = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'error_envio') = 0
  AND
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'detalle_error') = 1,
  'ALTER TABLE notificaciones CHANGE detalle_error error_envio TEXT',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Si no existe ninguna columna para guardar el error de envio, se crea.
SET @sql = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'error_envio') = 0,
  'ALTER TABLE notificaciones ADD COLUMN error_envio TEXT AFTER leida',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Fecha de envio para notificaciones entregadas correctamente.
SET @sql = IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificaciones' AND COLUMN_NAME = 'enviada_en') = 0,
  'ALTER TABLE notificaciones ADD COLUMN enviada_en DATETIME NULL AFTER leida_en',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
