import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NxWelcome } from './nx-welcome';
import { HistorialDetallado } from '../components/HistorialDetallado/HistorialDetallado';


@Component({
  imports: [CommonModule, HistorialDetallado],
  selector: 'app-MF_HistorialDetallado-entry',
  template: `<app-historial-detallado></app-historial-detallado>`,

})
export class RemoteEntry {}
