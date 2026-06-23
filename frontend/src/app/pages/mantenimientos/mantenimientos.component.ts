import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { EstadoBadgePipe } from '../../shared/estado-badge.pipe';

interface Mantenimiento {
  id_mantenimiento: number;
  equipo: string;
  tecnico?: string;
  tipo: string;
  estado: string;
  descripcion: string;
  fecha_programada: string;
}

@Component({
  selector: 'app-mantenimientos',
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule, EstadoBadgePipe],
  templateUrl: './mantenimientos.component.html'
})
export class MantenimientosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);

  mantenimientos$!: Observable<Mantenimiento[]>;
  filtroEstado = '';

  formulario = this.fb.nonNullable.group({
    id_equipo: [1, [Validators.required, Validators.min(1)]],
    id_tecnico: [1],
    tipo: ['preventivo', Validators.required],
    descripcion: ['', Validators.required],
    falla_reportada: [''],
    observaciones: [''],
    fecha_programada: ['', Validators.required]
  });

  ngOnInit() {
    this.cargar();
  }

  cargar(estado = this.filtroEstado) {
    this.filtroEstado = estado;
    this.mantenimientos$ = this.api.get<Mantenimiento[]>('/mantenimientos', { estado });
  }

  guardar() {
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    this.api.post('/mantenimientos', this.formulario.getRawValue()).subscribe(() => {
      this.formulario.reset({ id_equipo: 1, id_tecnico: 1, tipo: 'preventivo' });
      this.cargar();
    });
  }

  siguienteEstado(estado: string): string | null {
    const flujo: Record<string, string> = {
      Pendiente: 'En proceso',
      'En proceso': 'Finalizado',
      Finalizado: 'Cerrado'
    };
    return flujo[estado] || null;
  }

  avanzarEstado(item: Mantenimiento) {
    const estadoNuevo = this.siguienteEstado(item.estado);
    if (!estadoNuevo) return;
    this.api.patch(`/mantenimientos/${item.id_mantenimiento}/estado`, {
      estado_nuevo: estadoNuevo,
      comentario: `Cambio manual desde el panel a ${estadoNuevo}`
    }).subscribe(() => this.cargar());
  }
}
