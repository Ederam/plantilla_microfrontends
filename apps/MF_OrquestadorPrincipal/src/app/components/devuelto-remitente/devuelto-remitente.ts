import { Component, Input, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mi-org-devuelto-remitente',
  standalone: true,
  imports: [CommonModule], // <-- por si tu template usa *ngIf/*ngFor
  templateUrl: './devuelto-remitente.html',
  styleUrls: ['./devuelto-remitente.scss'],
})
export class DevueltoRemitente implements OnInit, AfterViewInit, OnDestroy {
  private static _seq = 0;
  private id = ++DevueltoRemitente._seq;

  constructor() { console.log(`[DR#${this.id}] ctor`); }
  ngOnInit() { console.log(`[DR#${this.id}] ngOnInit`); }
  ngAfterViewInit() { console.log(`[DR#${this.id}] ngAfterViewInit (render)`); }
  ngOnDestroy() { console.log(`[DR#${this.id}] ngOnDestroy`); }

  @Input() intento1 = { fecha: '17/02/24', motivo: 'Intentamos entregar...', hora: '08:04 a.m.' };
  @Input() intento2 = { fecha: '18/02/24', motivo: 'El destinatario no quiso...', hora: '09:46 a.m.' };
  @Input() devolucion = { fecha: '20/02/24', hora: '06:00 p.m.', guia: '3000216370550' };
  @Input() evidenciaUrl = '/assets/imagenes/entrega-fallida.png';
}
