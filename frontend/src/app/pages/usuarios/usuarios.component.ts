import { Component, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { obtenerMensajeError } from '../../core/mensajes-error';

interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
  rol: string;
  activo: boolean;
  especialidad?: string;
  telefono?: string;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './usuarios.component.html'
})
export class UsuariosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private auth = inject(AuthService);
  usuarios: Usuario[] = [];
  usuarioSeleccionado: Usuario | null = null;
  mostrarContrasena = false;
  error = '';
  mensaje = '';

  formulario = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    correo: ['', [Validators.required, Validators.email]],
    rol: ['supervisor', Validators.required],
    activo: [true],
    contrasena: [''],
    especialidad: [''],
    telefono: ['']
  });

  ngOnInit() {
    if (this.esSupervisor()) {
      this.formulario.patchValue({ rol: 'tecnico' });
    }
    this.cargar();
  }

  cargar() {
    this.api.get<Usuario[]>('/usuarios').subscribe({
      next: (usuarios) => (this.usuarios = usuarios),
      error: (e) => (this.error = obtenerMensajeError(e, 'No se pudieron cargar los usuarios'))
    });
  }

  guardar() {
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    const datos = { ...this.formulario.getRawValue(), rol: this.esSupervisor() ? 'tecnico' : this.formulario.getRawValue().rol };
    const peticion = this.usuarioSeleccionado
      ? this.api.put(`/usuarios/${this.usuarioSeleccionado.id_usuario}`, datos)
      : this.api.post('/usuarios/registro', datos);

    peticion.subscribe({
      next: () => {
        this.mensaje = 'Usuario guardado correctamente';
        this.cancelar();
        this.cargar();
      },
      error: (e) => (this.error = obtenerMensajeError(e, 'No se pudo guardar el usuario'))
    });
  }

  seleccionar(usuario: Usuario) {
    this.usuarioSeleccionado = usuario;
    this.formulario.reset({ ...usuario, rol: this.esSupervisor() ? 'tecnico' : usuario.rol, contrasena: '' });
  }

  cambiarContrasena(usuario: Usuario) {
    const contrasena = prompt(`Nueva contrasena para ${usuario.nombre}`);
    if (!contrasena) return;
    this.api.patch(`/usuarios/${usuario.id_usuario}/contrasena`, { contrasena }).subscribe({
      next: () => (this.mensaje = 'Contrasena actualizada'),
      error: (e) => (this.error = obtenerMensajeError(e, 'No se pudo cambiar la contrasena'))
    });
  }

  eliminar(usuario: Usuario) {
    if (!confirm(`Eliminar permanentemente el usuario ${usuario.nombre}?`)) return;
    this.api.delete(`/usuarios/${usuario.id_usuario}`).subscribe({
      next: () => this.cargar(),
      error: (e) => (this.error = obtenerMensajeError(e, 'No se pudo eliminar el usuario'))
    });
  }

  cancelar() {
    this.usuarioSeleccionado = null;
    this.mostrarContrasena = false;
    this.formulario.reset({
      rol: this.esSupervisor() ? 'tecnico' : 'supervisor',
      activo: true,
      especialidad: '',
      telefono: ''
    });
  }

  esSupervisor() {
    return this.auth.tieneRol('supervisor') && !this.auth.tieneRol('administrador');
  }

  puedeEliminar() {
    return this.auth.tieneRol('administrador');
  }

  esRolTecnico() {
    return this.formulario.controls.rol.value === 'tecnico';
  }

  etiquetaRol(rol: string) {
    return rol === 'tecnico' ? 'Técnico' : rol;
  }
}
