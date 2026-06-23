import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, Routes } from '@angular/router';
import { AppComponent } from './app/app.component';
import { authInterceptor } from './app/core/auth.interceptor';
import { authGuard } from './app/core/auth.guard';
import { LoginComponent } from './app/pages/login/login.component';
import { RegistroComponent } from './app/pages/registro/registro.component';
import { DashboardComponent } from './app/pages/dashboard/dashboard.component';
import { UsuariosComponent } from './app/pages/usuarios/usuarios.component';
import { TecnicosComponent } from './app/pages/tecnicos/tecnicos.component';
import { EquiposComponent } from './app/pages/equipos/equipos.component';
import { MantenimientosComponent } from './app/pages/mantenimientos/mantenimientos.component';
import { ReportesComponent } from './app/pages/reportes/reportes.component';
import { NotificacionesComponent } from './app/pages/notificaciones/notificaciones.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  {
    path: '',
    component: DashboardComponent,
    canActivate: [authGuard],
    children: [
      { path: 'usuarios', component: UsuariosComponent },
      { path: 'tecnicos', component: TecnicosComponent },
      { path: 'equipos', component: EquiposComponent },
      { path: 'mantenimientos', component: MantenimientosComponent },
      { path: 'reportes', component: ReportesComponent },
      { path: 'notificaciones', component: NotificacionesComponent },
      { path: '', redirectTo: 'equipos', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '' }
];

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes), provideHttpClient(withInterceptors([authInterceptor]))]
}).catch((error) => console.error(error));

