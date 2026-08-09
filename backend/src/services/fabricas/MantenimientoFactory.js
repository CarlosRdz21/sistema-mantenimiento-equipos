import { validarEstadoMantenimiento } from '../estados/EstadoMantenimiento.js';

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
      estado: datos.estado || (datos.id_tecnico ? 'Asignado' : 'Pendiente')
    };

    validarEstadoMantenimiento(base.estado);

    if (!['Pendiente', 'Asignado'].includes(base.estado)) {
      throw Object.assign(new Error('El mantenimiento solo puede crearse como Pendiente o Asignado'), { estado: 400 });
    }

    if (base.estado === 'Asignado' && !base.id_tecnico) {
      throw Object.assign(new Error('Para crear un mantenimiento Asignado debes indicar un tecnico'), { estado: 400 });
    }

    if (tipo === 'preventivo') {
      return { ...base, descripcion: datos.descripcion || 'Mantenimiento preventivo programado' };
    }

    if (tipo === 'correctivo') {
      return { ...base, descripcion: datos.descripcion || 'Mantenimiento correctivo por falla reportada' };
    }

    return { ...base, descripcion: datos.descripcion || 'Mantenimiento predictivo por condicion del equipo' };
  }
}
