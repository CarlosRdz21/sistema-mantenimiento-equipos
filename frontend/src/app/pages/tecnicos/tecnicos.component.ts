import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';

interface Tecnico {
  id_tecnico: number;
  nombre: string;
  especialidad: string;
  telefono?: string;
  correo?: string;
}

@Component({
  selector: 'app-tecnicos',
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule],
  templateUrl: './tecnicos.component.html'
})
export class TecnicosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);

  tecnicos$!: Observable<Tecnico[]>;

  formulario = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    especialidad: ['', Validators.required],
    telefono: [''],
    correo: ['', Validators.email]
  });

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.tecnicos$ = this.api.get<Tecnico[]>('/tecnicos');
  }

  guardar() {
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    this.api.post('/tecnicos', this.formulario.getRawValue()).subscribe(() => {
      this.formulario.reset();
      this.cargar();
    });
  }
}
