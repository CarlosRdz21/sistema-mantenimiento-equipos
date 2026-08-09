import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { obtenerMensajeError } from '../../core/mensajes-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private readonly correoRecordadoKey = 'correo_recordado_mantenimiento';
  private readonly correosRecordadosKey = 'correos_recordados_mantenimiento';

  error = '';
  correosRecordados: string[] = [];
  mostrarContrasena = false;

  formulario = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', Validators.required],
    recordarme: [false]
  });

  ngOnInit() {
    this.correosRecordados = this.obtenerCorreosRecordados();
    const correoRecordado = localStorage.getItem(this.correoRecordadoKey);
    if (correoRecordado) this.formulario.patchValue({ correo: correoRecordado, recordarme: true });
  }

  ingresar() {
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    const { correo, contrasena, recordarme } = this.formulario.getRawValue();

    this.auth.login(correo, contrasena).subscribe({
      next: () => {
        this.guardarCorreoEnHistorial(correo);
        if (recordarme) localStorage.setItem(this.correoRecordadoKey, correo);
        else localStorage.removeItem(this.correoRecordadoKey);
        this.router.navigate(['/']);
      },
      error: (respuesta) => {
        this.error = obtenerMensajeError(respuesta, 'Correo o contrasena incorrectos');
      }
    });
  }

  private obtenerCorreosRecordados() {
    const texto = localStorage.getItem(this.correosRecordadosKey);
    if (!texto) return [];

    try {
      const correos = JSON.parse(texto);
      return Array.isArray(correos) ? correos.filter((correo) => typeof correo === 'string') : [];
    } catch {
      return [];
    }
  }

  private guardarCorreoEnHistorial(correo: string) {
    const correoNormalizado = correo.trim().toLowerCase();
    const correos = [correoNormalizado, ...this.correosRecordados.filter((item) => item !== correoNormalizado)].slice(
      0,
      8
    );

    this.correosRecordados = correos;
    localStorage.setItem(this.correosRecordadosKey, JSON.stringify(correos));
  }
}
