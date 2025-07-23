import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PasosValidacionComponent } from '../components/pasosValidacion/pasosValidacion.component';

@Component({
  imports: [CommonModule,PasosValidacionComponent],
  selector: 'app-mf-validacionid-entry',
  template: `<app-pasos-validacion></app-pasos-validacion>`,
})
export class RemoteEntry {}
