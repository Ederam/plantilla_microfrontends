import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NxWelcome } from './nx-welcome';
import { Mapa } from '../components/Mapa/Mapa';

@Component({
  imports: [CommonModule, Mapa],
  selector: 'app-MF_Mapa-entry',
  template: `<app-mapa></app-mapa>`,
})
export class RemoteEntry {}
