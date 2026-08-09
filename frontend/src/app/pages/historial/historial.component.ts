import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { obtenerMensajeError } from '../../core/mensajes-error';
import { EstadoBadgePipe } from '../../shared/estado-badge.pipe';

interface Equipo { id_equipo: number; codigo_inventario: string; nombre: string; marca?: string; modelo?: string; }
interface Mantenimiento { id_mantenimiento: number; tecnico?: string; tipo: string; estado: string; descripcion: string; falla_reportada?: string; observaciones?: string; fecha_programada: string; fecha_inicio?: string; fecha_finalizacion?: string; }
interface Historial { id_historial: number; estado_anterior?: string; estado_nuevo: string; comentario?: string; usuario?: string; registrado_en: string; }

@Component({ selector: 'app-historial', standalone: true, imports: [DatePipe, ReactiveFormsModule, EstadoBadgePipe], templateUrl: './historial.component.html' })
export class HistorialComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  equipos: Equipo[] = [];
  mantenimientos: Mantenimiento[] = [];
  historial: Historial[] = [];
  mantenimientoSeleccionado: Mantenimiento | null = null;
  cargandoEquipos = false;
  cargandoMantenimientos = false;
  cargandoHistorial = false;
  error = '';
  formulario = this.fb.nonNullable.group({ id_equipo: [0] });
  ngOnInit() { this.cargarEquipos(); }
  cargarEquipos() { this.cargandoEquipos = true; this.api.get<Equipo[]>('/equipos').subscribe({ next: (e) => { this.equipos = e; this.cargandoEquipos = false; }, error: (e) => { this.error = obtenerMensajeError(e, 'No se pudieron cargar los equipos'); this.cargandoEquipos = false; } }); }
  cargarMantenimientos() { const id = this.formulario.controls.id_equipo.value; this.mantenimientos = []; this.historial = []; this.mantenimientoSeleccionado = null; if (!id) return; this.cargandoMantenimientos = true; this.api.get<Mantenimiento[]>('/mantenimientos', { id_equipo: String(id) }).subscribe({ next: (m) => { this.mantenimientos = m; this.cargandoMantenimientos = false; }, error: (e) => { this.error = obtenerMensajeError(e, 'No se pudo cargar el historial del equipo'); this.cargandoMantenimientos = false; } }); }
  seleccionarMantenimiento(m: Mantenimiento) { this.mantenimientoSeleccionado = m; this.historial = []; this.cargandoHistorial = true; this.api.get<Historial[]>(`/mantenimientos/${m.id_mantenimiento}/historial`).subscribe({ next: (h) => { this.historial = h; this.cargandoHistorial = false; }, error: (e) => { this.error = obtenerMensajeError(e, 'No se pudo cargar el seguimiento'); this.cargandoHistorial = false; } }); }
}
