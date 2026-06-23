import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.component.html'
})
export class RegistroComponent {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private router = inject(Router);

  mensaje = '';

  formulario = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required, Validators.minLength(8)]],
    rol: ['supervisor', Validators.required]
  });

  registrar() {
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    this.api.post('/usuarios/registro', this.formulario.getRawValue()).subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => (this.mensaje = 'No se pudo registrar el usuario')
    });
  }
}
