import { Pipe, PipeTransform } from '@angular/core';

// Traduce estados a clases Bootstrap para lectura rapida.
@Pipe({ name: 'estadoBadge', standalone: true })
export class EstadoBadgePipe implements PipeTransform {
  transform(estado: string): string {
    const mapa: Record<string, string> = {
      Pendiente: 'text-bg-warning',
      Asignado: 'text-bg-primary',
      'En proceso': 'text-bg-info',
      Finalizado: 'text-bg-success',
      Cerrado: 'text-bg-secondary',
      Cancelado: 'text-bg-danger',
      Disponible: 'text-bg-success',
      'En mantenimiento': 'text-bg-warning',
      Reparado: 'text-bg-primary',
      'Fuera de servicio': 'text-bg-danger'
    };
    return mapa[estado] || 'text-bg-light';
  }
}
