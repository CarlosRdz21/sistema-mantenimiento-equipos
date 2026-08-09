import { Component, OnInit, inject } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { obtenerMensajeError } from '../../core/mensajes-error';

interface Tecnico {
  id_tecnico: number;
  nombre: string;
  especialidad: string;
  telefono?: string;
  correo?: string;
  activo?: boolean;
}

@Component({
  selector: 'app-tecnicos',
  standalone: true,
  templateUrl: './tecnicos.component.html'
})
export class TecnicosComponent implements OnInit {
  private api = inject(ApiService);
  tecnicos: Tecnico[] = [];
  error = '';
  cargando = false;

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando = true;
    this.error = '';
    this.api.get<Tecnico[]>('/tecnicos').subscribe({
      next: (tecnicos) => {
        this.tecnicos = tecnicos;
        this.cargando = false;
      },
      error: (e) => {
        this.error = obtenerMensajeError(e, 'No se pudieron cargar los tecnicos');
        this.cargando = false;
      }
    });
  }
}
