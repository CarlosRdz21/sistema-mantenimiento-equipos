import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private auth = inject(AuthService);
  private api = inject(ApiService);
  usuario = this.auth.obtenerUsuario();
  notificacionesNoLeidas = 0;
  private readonly refrescarNotificaciones = () => this.cargarNotificacionesNoLeidas();

  ngOnInit() {
    this.cargarNotificacionesNoLeidas();
    window.addEventListener('notificaciones-actualizadas', this.refrescarNotificaciones);
    window.addEventListener('focus', this.refrescarNotificaciones);
  }

  ngOnDestroy() {
    window.removeEventListener('notificaciones-actualizadas', this.refrescarNotificaciones);
    window.removeEventListener('focus', this.refrescarNotificaciones);
  }

  cargarNotificacionesNoLeidas() {
    this.api.get<{ total: number }>('/notificaciones/no-leidas').subscribe({
      next: (respuesta) => {
        this.notificacionesNoLeidas = respuesta.total;
      },
      error: () => {
        this.notificacionesNoLeidas = 0;
      }
    });
  }

  tieneRol(...roles: string[]) {
    return this.auth.tieneRol(...roles);
  }

  etiquetaRol(rol?: string) {
    return rol === 'tecnico' ? 'Técnico' : rol;
  }

  salir() {
    this.auth.cerrarSesion();
  }
}
