import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { obtenerMensajeError } from '../../core/mensajes-error';

interface Notificacion { id_notificacion: number; remitente?: string; destinatario: string; nombre_remitente?: string; nombre_destinatario?: string; asunto: string; mensaje: string; estado: string; leida: boolean; error_envio?: string; creada_en: string; }
interface UsuarioDestinatario { id_usuario: number; nombre: string; correo: string; rol: string; }

@Component({ selector: 'app-notificaciones', standalone: true, imports: [DatePipe, ReactiveFormsModule], templateUrl: './notificaciones.component.html' })
export class NotificacionesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  notificaciones: Notificacion[] = [];
  destinatarios: UsuarioDestinatario[] = [];
  bandeja: 'recibidas' | 'enviadas' = 'recibidas';
  noLeidas = 0;
  notificacionSeleccionada: Notificacion | null = null;
  mensaje = '';
  error = '';
  formulario = this.fb.nonNullable.group({ id_destinatario: [0, [Validators.required, Validators.min(1)]], asunto: ['', Validators.required], mensaje: ['', Validators.required] });
  formularioRespuesta = this.fb.nonNullable.group({ mensaje: ['', Validators.required] });
  ngOnInit() { this.cargarDestinatarios(); this.cargar(); }
  cargar(bandeja = this.bandeja) { this.bandeja = bandeja; this.api.get<Notificacion[]>('/notificaciones', { bandeja }).subscribe({ next: (n) => this.notificaciones = n, error: (e) => this.error = obtenerMensajeError(e, 'No se pudieron cargar las notificaciones') }); this.actualizarConteoNoLeidas(); }
  actualizarConteoNoLeidas() { this.api.get<{ total: number }>('/notificaciones/no-leidas').subscribe({ next: (r) => { this.noLeidas = r.total; window.dispatchEvent(new CustomEvent('notificaciones-actualizadas')); }, error: () => this.noLeidas = 0 }); }
  cargarDestinatarios() { this.api.get<UsuarioDestinatario[]>('/notificaciones/destinatarios').subscribe({ next: (u) => this.destinatarios = u, error: (e) => this.error = obtenerMensajeError(e, 'No se pudieron cargar los destinatarios') }); }
  enviar() { if (this.formulario.invalid) return this.formulario.markAllAsTouched(); this.api.post<Notificacion>('/notificaciones/enviar', { ...this.formulario.getRawValue(), id_mantenimiento: null }).subscribe({ next: () => { this.formulario.reset({ id_destinatario: 0 }); this.mensaje = 'Notificacion enviada correctamente'; this.cargar('enviadas'); }, error: (e) => this.error = obtenerMensajeError(e, 'No se pudo enviar la notificacion') }); }
  seleccionar(n: Notificacion) { this.notificacionSeleccionada = n; this.formularioRespuesta.reset(); if (this.bandeja === 'recibidas' && !n.leida) { n.leida = true; this.noLeidas = Math.max(this.noLeidas - 1, 0); window.dispatchEvent(new CustomEvent('notificaciones-actualizadas')); this.api.patch(`/notificaciones/${n.id_notificacion}/leida`, {}).subscribe({ next: () => this.cargar(), error: (e) => { n.leida = false; this.error = obtenerMensajeError(e, 'No se pudo marcar como leida'); this.actualizarConteoNoLeidas(); } }); } }
  responder() { if (!this.notificacionSeleccionada || this.formularioRespuesta.invalid) return this.formularioRespuesta.markAllAsTouched(); this.api.post(`/notificaciones/${this.notificacionSeleccionada.id_notificacion}/responder`, this.formularioRespuesta.getRawValue()).subscribe({ next: () => { this.mensaje = 'Respuesta enviada correctamente'; this.cargar('enviadas'); }, error: (e) => this.error = obtenerMensajeError(e, 'No se pudo responder') }); }
  etiquetaRol(rol: string) { return rol === 'tecnico' ? 'Técnico' : rol; }
}
