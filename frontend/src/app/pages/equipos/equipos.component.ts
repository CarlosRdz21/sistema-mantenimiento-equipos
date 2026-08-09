import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { obtenerMensajeError } from '../../core/mensajes-error';
import { EstadoBadgePipe } from '../../shared/estado-badge.pipe';

interface Equipo { id_equipo: number; codigo_inventario: string; nombre: string; marca?: string; modelo?: string; numero_serie?: string; ubicacion?: string; estado: string; observaciones?: string; }

@Component({ selector: 'app-equipos', standalone: true, imports: [AsyncPipe, ReactiveFormsModule, EstadoBadgePipe], templateUrl: './equipos.component.html' })
export class EquiposComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private auth = inject(AuthService);
  equipos$!: Observable<Equipo[]>;
  estados = ['Disponible', 'En mantenimiento', 'Reparado', 'Fuera de servicio'];
  equipoSeleccionado: Equipo | null = null;
  cargando = false;
  error = '';
  mensaje = '';
  formulario = this.fb.nonNullable.group({ codigo_inventario: ['', Validators.required], nombre: ['', Validators.required], marca: [''], modelo: [''], numero_serie: [''], ubicacion: [''], estado: ['Disponible', Validators.required], observaciones: [''] });
  ngOnInit() { this.cargar(); }
  cargar() { this.cargando = true; this.error = ''; this.equipos$ = this.api.get<Equipo[]>('/equipos'); this.equipos$.subscribe({ next: () => this.cargando = false, error: () => { this.cargando = false; this.error = 'No se pudieron cargar los equipos'; } }); }
  guardar() {
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    const datos = this.formulario.getRawValue();
    const req = this.equipoSeleccionado ? this.api.put(`/equipos/${this.equipoSeleccionado.id_equipo}`, datos) : this.api.post('/equipos', datos);
    req.subscribe({ next: () => { this.mensaje = 'Equipo guardado correctamente'; this.cancelarEdicion(); this.cargar(); }, error: (e) => this.error = obtenerMensajeError(e, 'No se pudo guardar el equipo') });
  }
  cambiarEstado(equipo: Equipo, estado: string) { this.api.patch(`/equipos/${equipo.id_equipo}/estado`, { estado }).subscribe({ next: () => this.cargar(), error: (e) => this.error = obtenerMensajeError(e, 'No se pudo cambiar el estado') }); }
  seleccionar(e: Equipo) { this.equipoSeleccionado = e; this.formulario.reset({ codigo_inventario: e.codigo_inventario, nombre: e.nombre, marca: e.marca || '', modelo: e.modelo || '', numero_serie: e.numero_serie || '', ubicacion: e.ubicacion || '', estado: e.estado, observaciones: e.observaciones || '' }); }
  cancelarEdicion() { this.equipoSeleccionado = null; this.formulario.reset({ estado: 'Disponible' }); }
  eliminar(equipo: Equipo) { if (!confirm(`Eliminar el equipo ${equipo.codigo_inventario}?`)) return; this.api.delete(`/equipos/${equipo.id_equipo}`).subscribe({ next: () => this.cargar(), error: (e) => this.error = obtenerMensajeError(e, 'No se pudo eliminar el equipo') }); }
  puedeGestionar() { return this.auth.tieneRol('administrador', 'supervisor'); }
}
