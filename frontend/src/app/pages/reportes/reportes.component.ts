import { Component, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';

interface ReporteEstado {
  estado: string;
  tipo?: string;
  total: number;
}

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './reportes.component.html'
})
export class ReportesComponent implements OnInit {
  equipos$!: Observable<ReporteEstado[]>;
  mantenimientos$!: Observable<ReporteEstado[]>;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.equipos$ = this.api.get<ReporteEstado[]>('/reportes/equipos/estado');
    this.mantenimientos$ = this.api.get<ReporteEstado[]>('/reportes/mantenimientos/resumen');
  }
}

