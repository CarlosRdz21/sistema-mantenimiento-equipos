import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { ApiService } from './api.service';

interface RespuestaLogin {
  token: string;
  usuario: { nombre: string; correo: string; rol: string };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private api: ApiService, private router: Router) {}

  login(correo: string, contrasena: string) {
    return this.api.post<RespuestaLogin>('/auth/login', { correo, contrasena }).pipe(
      tap((respuesta) => {
        localStorage.setItem('token_mantenimiento', respuesta.token);
        localStorage.setItem('usuario_mantenimiento', JSON.stringify(respuesta.usuario));
      })
    );
  }

  cerrarSesion() {
    localStorage.removeItem('token_mantenimiento');
    localStorage.removeItem('usuario_mantenimiento');
    this.router.navigate(['/login']);
  }

  obtenerUsuario() {
    const texto = localStorage.getItem('usuario_mantenimiento');
    return texto ? JSON.parse(texto) : null;
  }
}

