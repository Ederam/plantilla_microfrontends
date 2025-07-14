import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComunicacionEnvia } from '../components/comunicacionEnvia';

@Component({
  selector: 'app-remote-entry',
  imports: [CommonModule, ComunicacionEnvia],
  template: `<app-comunicacion-envia></app-comunicacion-envia>`,
  standalone: true
})
export class RemoteEntry {}
