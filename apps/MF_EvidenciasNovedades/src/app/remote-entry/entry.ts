import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComunicacionRecibe } from '../components/comunicacionRecibe';

@Component({
  imports: [CommonModule, ComunicacionRecibe],
  selector: 'app-MF_EvidenciasNovedades-entry',
  template: `<app-comunicacion-recibe></app-comunicacion-recibe>`,
  standalone: true
})
export class RemoteEntry {}
