import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { ApiService } from './api.service';

interface RespuestaLogin {
  token: string;
  usuario: { id_usuario: number; nombre: string; correo: string; rol: string };
}

interface UsuarioSesion {
  id_usuario?: number;
  nombre: string;
  correo: string;
  rol: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private api: ApiService, private router: Router) {}

  login(correo: string, contrasena: string) {
    return this.api.post<RespuestaLogin>('/auth/login', { correo, contrasena }).pipe(
      tap((respuesta) => {
        sessionStorage.setItem('token_mantenimiento', respuesta.token);
        sessionStorage.setItem('usuario_mantenimiento', JSON.stringify(respuesta.usuario));
      })
    );
  }

  cerrarSesion() {
    sessionStorage.removeItem('token_mantenimiento');
    sessionStorage.removeItem('usuario_mantenimiento');
    localStorage.removeItem('token_mantenimiento');
    localStorage.removeItem('usuario_mantenimiento');
    this.router.navigate(['/login']);
  }

  obtenerUsuario(): UsuarioSesion | null {
    const texto = sessionStorage.getItem('usuario_mantenimiento');
    return texto ? JSON.parse(texto) : null;
  }

  estaAutenticado() {
    return Boolean(sessionStorage.getItem('token_mantenimiento'));
  }

  tieneRol(...roles: string[]) {
    return roles.includes(this.obtenerUsuario()?.rol || '');
  }
}
