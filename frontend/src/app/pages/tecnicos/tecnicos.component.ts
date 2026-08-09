import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { obtenerMensajeError } from '../../core/mensajes-error';

interface Tecnico { id_tecnico: number; nombre: string; especialidad: string; telefono?: string; correo?: string; activo?: boolean; }

@Component({ selector: 'app-tecnicos', standalone: true, imports: [ReactiveFormsModule], templateUrl: './tecnicos.component.html' })
export class TecnicosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private auth = inject(AuthService);
  tecnicos: Tecnico[] = [];
  tecnicoSeleccionado: Tecnico | null = null;
  error = '';

  formulario = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    especialidad: ['', Validators.required],
    telefono: [''],
    correo: [''],
    activo: [true]
  });

  ngOnInit() { this.cargar(); }
  cargar() { this.api.get<Tecnico[]>('/tecnicos').subscribe({ next: (t) => this.tecnicos = t, error: (e) => this.error = obtenerMensajeError(e, 'No se pudieron cargar los técnicos') }); }
  guardar() {
    if (!this.puedeGestionar()) return;
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    const datos = this.formulario.getRawValue();
    const req = this.tecnicoSeleccionado ? this.api.put(`/tecnicos/${this.tecnicoSeleccionado.id_tecnico}`, datos) : this.api.post('/tecnicos', datos);
    req.subscribe({ next: () => { this.cancelar(); this.cargar(); }, error: (e) => this.error = obtenerMensajeError(e, 'No se pudo guardar el técnico') });
  }
  seleccionar(t: Tecnico) { if (!this.puedeGestionar()) return; this.tecnicoSeleccionado = t; this.formulario.reset({ nombre: t.nombre, especialidad: t.especialidad, telefono: t.telefono || '', correo: t.correo || '', activo: t.activo ?? true }); }
  eliminar(t: Tecnico) { if (!confirm(`Eliminar técnico ${t.nombre}?`)) return; this.api.delete(`/tecnicos/${t.id_tecnico}`).subscribe({ next: () => this.cargar(), error: (e) => this.error = obtenerMensajeError(e, 'No se pudo eliminar el técnico') }); }
  cancelar() { this.tecnicoSeleccionado = null; this.formulario.reset({ activo: true }); }
  puedeGestionar() { return this.auth.tieneRol('administrador'); }
  puedeEliminar() { return this.auth.tieneRol('administrador'); }
}
