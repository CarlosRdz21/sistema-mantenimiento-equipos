import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { obtenerMensajeError } from '../../core/mensajes-error';

interface ReportesDashboard {
  totales?: Record<string, number>;
  equiposEncontrados?: any[];
  equiposPorEstado?: any[];
  mantenimientosPorEstado?: any[];
  mantenimientosPorTipo?: any[];
  proximosMantenimientos?: any[];
  equiposAtencion?: any[];
  actividadReciente?: any[];
}

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './reportes.component.html'
})
export class ReportesComponent implements OnInit {
  private api = inject(ApiService);

  reporte: ReportesDashboard = {};
  codigoEquipo = '';
  cargando = false;
  error = '';

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando = true;
    this.error = '';

    this.api.get<ReportesDashboard>('/reportes/dashboard', { codigo_equipo: this.codigoEquipo.trim() }).subscribe({
      next: (reporte) => {
        this.reporte = reporte;
        this.cargando = false;
      },
      error: (respuesta) => {
        this.error = obtenerMensajeError(respuesta, 'No se pudieron cargar los reportes');
        this.cargando = false;
      }
    });
  }
}
