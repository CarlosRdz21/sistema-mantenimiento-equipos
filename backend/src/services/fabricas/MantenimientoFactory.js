// Factory Method: centraliza la creacion de distintos tipos de mantenimiento.
export class MantenimientoFactory {
  static crear(tipo, datos) {
    const tiposPermitidos = ['preventivo', 'correctivo', 'predictivo'];
    if (!tiposPermitidos.includes(tipo)) {
      throw Object.assign(new Error('Tipo de mantenimiento no permitido'), { estado: 400 });
    }

    const base = {
      ...datos,
      tipo,
      estado: datos.estado || 'Pendiente'
    };

    if (tipo === 'preventivo') {
      return { ...base, descripcion: datos.descripcion || 'Mantenimiento preventivo programado' };
    }

    if (tipo === 'correctivo') {
      return { ...base, descripcion: datos.descripcion || 'Mantenimiento correctivo por falla reportada' };
    }

    return { ...base, descripcion: datos.descripcion || 'Mantenimiento predictivo por condicion del equipo' };
  }
}

