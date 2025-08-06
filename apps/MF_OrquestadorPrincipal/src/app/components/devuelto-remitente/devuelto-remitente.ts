import { Component, Input } from '@angular/core';

@Component({
  selector: 'mi-org-devuelto-remitente',
  standalone: true,
  templateUrl: './devuelto-remitente.html',
  styleUrls: ['./devuelto-remitente.scss'],
})
export class DevueltoRemitente {
  @Input() intento1 = {
    fecha: '17/02/24',
    motivo: 'Intentamos entregar pero en esa dirección no conocen al destinatario.',
    hora: '08:04 a.m.',
  };

  @Input() intento2 = {
    fecha: '18/02/24',
    motivo: 'El destinatario no quiso recibir el paquete.',
    hora: '09:46 a.m.',
  };

  @Input() devolucion = {
    fecha: '20/02/24',
    hora: '06:00 p.m.',
    guia: '3000216370550',
  };

  @Input() evidenciaUrl = '/assets/imagenes/entrega-fallida.png';
}
