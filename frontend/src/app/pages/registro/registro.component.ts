import { Component } from '@angular/core';
import { UsuariosComponent } from '../usuarios/usuarios.component';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [UsuariosComponent],
  template: '<app-usuarios />'
})
export class RegistroComponent {}
