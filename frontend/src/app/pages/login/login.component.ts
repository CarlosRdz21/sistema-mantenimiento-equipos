import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  error = '';

  formulario = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required]]
  });

  ingresar() {
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    this.auth.login(this.formulario.value.correo!, this.formulario.value.contrasena!).subscribe({
      next: () => this.router.navigate(['/']),
      error: () => (this.error = 'Correo o contrasena incorrectos')
    });
  }
}
