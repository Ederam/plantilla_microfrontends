import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NxWelcome } from './nx-welcome';
import { Principal } from '../Components/principal/principal';

@Component({
  imports: [CommonModule, Principal],
  selector: 'app-MF_GestionCambios-entry',
  template: `<app-principal-gestionCambios></app-principal-gestionCambios>`,
})
export class RemoteEntry {}
