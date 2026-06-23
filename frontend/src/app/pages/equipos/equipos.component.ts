import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { EstadoBadgePipe } from '../../shared/estado-badge.pipe';

interface Equipo {
  id_equipo: number;
  codigo_inventario: string;
  nombre: string;
  marca?: string;
  modelo?: string;
  ubicacion?: string;
  estado: string;
}

@Component({
  selector: 'app-equipos',
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule, EstadoBadgePipe],
  templateUrl: './equipos.component.html'
})
export class EquiposComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);

  equipos$!: Observable<Equipo[]>;
  estados = ['Disponible', 'En mantenimiento', 'Reparado', 'Fuera de servicio'];

  formulario = this.fb.nonNullable.group({
    codigo_inventario: ['', Validators.required],
    nombre: ['', Validators.required],
    marca: [''],
    modelo: [''],
    numero_serie: [''],
    ubicacion: [''],
    estado: ['Disponible', Validators.required],
    observaciones: ['']
  });

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.equipos$ = this.api.get<Equipo[]>('/equipos');
  }

  guardar() {
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    this.api.post('/equipos', this.formulario.getRawValue()).subscribe(() => {
      this.formulario.reset({ estado: 'Disponible' });
      this.cargar();
    });
  }

  cambiarEstado(equipo: Equipo, estado: string) {
    this.api.patch(`/equipos/${equipo.id_equipo}/estado`, { estado }).subscribe(() => this.cargar());
  }
}
