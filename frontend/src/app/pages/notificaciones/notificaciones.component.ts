import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';

interface Notificacion {
  id_notificacion: number;
  destinatario: string;
  asunto: string;
  mensaje: string;
  estado: string;
  creada_en: string;
}

@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule],
  templateUrl: './notificaciones.component.html'
})
export class NotificacionesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);

  notificaciones$!: Observable<Notificacion[]>;

  formulario = this.fb.nonNullable.group({
    destinatario: ['', [Validators.required, Validators.email]],
    asunto: ['', Validators.required],
    mensaje: ['', Validators.required],
    id_mantenimiento: [null as number | null]
  });

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.notificaciones$ = this.api.get<Notificacion[]>('/notificaciones');
  }

  enviar() {
    if (this.formulario.invalid) return this.formulario.markAllAsTouched();
    this.api.post('/notificaciones/enviar', this.formulario.getRawValue()).subscribe(() => {
      this.formulario.reset();
      this.cargar();
    });
  }
}
