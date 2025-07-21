import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NxWelcome } from './nx-welcome';
import { TrackingTimeline } from '../components/TrackingTimeline';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';


@Component({
  imports: [CommonModule, TrackingTimeline],
  standalone: true,
  selector: 'app-remote-entry',
  template: `<app-tracking-timeline></app-tracking-timeline>`,
  //template: `<app-tracking-timeline [estado]="'Envio-Exitoso'"></app-tracking-timeline>` // 👈 aquí defines qué estado cargar
  // template: `<app-tracking-timeline [estado]="'Pre-Guia'"></app-tracking-timeline>` // 👈 aquí defines qué estado cargar
  // template: `<app-tracking-timeline [estado]="'Entrega-Fallida'"></app-tracking-timeline>` // 👈 aquí defines qué estado cargar
  // template: `<app-tracking-timeline [estado]="'Entrega-Oficina'"></app-tracking-timeline>` // 👈 aquí defines qué estado cargar
})
export class RemoteEntry {}
