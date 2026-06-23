import { Component, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';

interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
  rol: string;
  activo: boolean;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './usuarios.component.html'
})
export class UsuariosComponent implements OnInit {
  usuarios$!: Observable<Usuario[]>;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.usuarios$ = this.api.get<Usuario[]>('/usuarios');
  }
}

