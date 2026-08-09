USE sistema_mantenimiento;

-- Amplia los estados del ciclo de mantenimiento para soportar asignacion y cancelacion.
ALTER TABLE mantenimientos
  MODIFY estado ENUM('Pendiente', 'Asignado', 'En proceso', 'Finalizado', 'Cerrado', 'Cancelado') NOT NULL DEFAULT 'Pendiente';
