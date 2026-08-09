import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, Routes } from '@angular/router';
import { AppComponent } from './app/app.component';
import { authInterceptor } from './app/core/auth.interceptor';
import { authGuard } from './app/core/auth.guard';
import { rolGuard } from './app/core/rol.guard';
import { LoginComponent } from './app/pages/login/login.component';
import { RegistroComponent } from './app/pages/registro/registro.component';
import { DashboardComponent } from './app/pages/dashboard/dashboard.component';
import { UsuariosComponent } from './app/pages/usuarios/usuarios.component';
import { TecnicosComponent } from './app/pages/tecnicos/tecnicos.component';
import { EquiposComponent } from './app/pages/equipos/equipos.component';
import { MantenimientosComponent } from './app/pages/mantenimientos/mantenimientos.component';
import { HistorialComponent } from './app/pages/historial/historial.component';
import { ReportesComponent } from './app/pages/reportes/reportes.component';
import { NotificacionesComponent } from './app/pages/notificaciones/notificaciones.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: DashboardComponent,
    canActivate: [authGuard],
    children: [
      { path: 'usuarios', component: UsuariosComponent, canActivate: [rolGuard], data: { roles: ['administrador'] } },
      { path: 'registro', component: RegistroComponent, canActivate: [rolGuard], data: { roles: ['administrador'] } },
      { path: 'tecnicos', component: TecnicosComponent, canActivate: [rolGuard], data: { roles: ['administrador', 'supervisor'] } },
      { path: 'equipos', component: EquiposComponent, canActivate: [rolGuard], data: { roles: ['administrador', 'supervisor', 'tecnico'] } },
      { path: 'mantenimientos', component: MantenimientosComponent, canActivate: [rolGuard], data: { roles: ['administrador', 'supervisor', 'tecnico'] } },
      { path: 'historial', component: HistorialComponent, canActivate: [rolGuard], data: { roles: ['administrador', 'supervisor', 'tecnico'] } },
      { path: 'reportes', component: ReportesComponent, canActivate: [rolGuard], data: { roles: ['administrador', 'supervisor'] } },
      { path: 'notificaciones', component: NotificacionesComponent, canActivate: [rolGuard], data: { roles: ['administrador', 'supervisor', 'tecnico'] } },
      { path: '', redirectTo: 'equipos', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '' }
];

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes), provideHttpClient(withInterceptors([authInterceptor]))]
}).catch((error) => console.error(error));
