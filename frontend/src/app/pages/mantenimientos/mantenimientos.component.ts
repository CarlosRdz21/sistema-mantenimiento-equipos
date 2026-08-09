import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, Observable, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { obtenerMensajeError } from '../../core/mensajes-error';
import { EstadoBadgePipe } from '../../shared/estado-badge.pipe';

interface Mantenimiento { id_mantenimiento: number; equipo: string; codigo_inventario?: string; id_tecnico?: number; tecnico?: string; tipo: string; estado: string; descripcion: string; fecha_programada: string; }
interface Equipo { id_equipo: number; codigo_inventario: string; nombre: string; }
interface Tecnico { id_tecnico: number; nombre: string; especialidad: string; }

@Component({ selector: 'app-mantenimientos', standalone: true, imports: [AsyncPipe, DatePipe, ReactiveFormsModule, EstadoBadgePipe], templateUrl: './mantenimientos.component.html' })
export class MantenimientosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private auth = inject(AuthService);
  mantenimientos$!: Observable<Mantenimiento[]>;
  equipos: Equipo[] = [];
  tecnicos: Tecnico[] = [];
  filtroEstado = '';
  error = '';
  mensaje = '';
  formulario = this.fb.nonNullable.group({ id_equipo: [0, [Validators.required, Validators.min(1)]], id_tecnico: [0], tipo: ['preventivo', Validators.required], descripcion: ['', Validators.required], fecha_programada: ['', Validators.required] });
  ngOnInit() { this.cargarCatalogos(); this.cargar(); }
  cargarCatalogos() {
    this.api.get<Equipo[]>('/equipos').subscribe({ next: (e) => this.equipos = e, error: (e) => this.error = obtenerMensajeError(e, 'No se pudieron cargar los equipos') });
    if (this.puedeProgramar()) this.api.get<Tecnico[]>('/tecnicos').subscribe({ next: (t) => this.tecnicos = t, error: (e) => this.error = obtenerMensajeError(e, 'No se pudieron cargar los técnicos') });
  }
  cargar(estado = this.filtroEstado) { this.filtroEstado = estado; this.error = ''; this.mantenimientos$ = this.api.get<Mantenimiento[]>('/mantenimientos', { estado }).pipe(catchError((e) => { this.error = obtenerMensajeError(e, 'No se pudieron cargar los mantenimientos'); return of([]); })); }
  guardar() { if (this.formulario.invalid) return this.formulario.markAllAsTouched(); const d = this.formulario.getRawValue(); this.api.post('/mantenimientos', { ...d, id_tecnico: d.id_tecnico || null }).subscribe({ next: () => { this.mensaje = 'Mantenimiento guardado correctamente'; this.formulario.reset({ id_equipo: 0, id_tecnico: 0, tipo: 'preventivo' }); this.cargar(); }, error: (e) => this.error = obtenerMensajeError(e, 'No se pudo guardar el mantenimiento') }); }
  siguienteEstado(item: Mantenimiento): string | null { if (item.estado === 'Pendiente' && !item.id_tecnico) return null; if (item.estado === 'Finalizado' && !this.puedeCerrar()) return null; const flujo: Record<string, string> = { Pendiente: 'Asignado', Asignado: 'En proceso', 'En proceso': 'Finalizado', Finalizado: 'Cerrado' }; return flujo[item.estado] || null; }
  puedeCancelar(estado: string) { return ['Pendiente', 'Asignado', 'En proceso'].includes(estado); }
  cambiarEstado(item: Mantenimiento, estadoNuevo: string | null) { if (!estadoNuevo) return; this.api.patch(`/mantenimientos/${item.id_mantenimiento}/estado`, { estado_nuevo: estadoNuevo, comentario: `Cambio manual desde el panel a ${estadoNuevo}` }).subscribe({ next: () => { this.mensaje = `Mantenimiento actualizado a ${estadoNuevo}`; this.cargar(); }, error: (e) => this.error = obtenerMensajeError(e, 'No se pudo cambiar el estado') }); }
  avanzarEstado(item: Mantenimiento) { this.cambiarEstado(item, this.siguienteEstado(item)); }
  rechazarCierre(item: Mantenimiento) { const comentario = prompt('Motivo del rechazo'); if (!comentario) return; this.api.patch(`/mantenimientos/${item.id_mantenimiento}/estado`, { estado_nuevo: 'Pendiente', comentario }).subscribe({ next: () => { this.mensaje = 'Cierre rechazado. El mantenimiento regreso a Pendiente'; this.cargar(); }, error: (e) => this.error = obtenerMensajeError(e, 'No se pudo rechazar el cierre') }); }
  cancelar(item: Mantenimiento) { this.cambiarEstado(item, 'Cancelado'); }
  puedeProgramar() { return this.auth.tieneRol('administrador', 'supervisor'); }
  puedeCerrar() { return this.auth.tieneRol('administrador', 'supervisor'); }
}
