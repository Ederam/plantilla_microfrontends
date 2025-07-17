import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuscarGuiasComponent } from '../components/BuscarGuias/BuscarGuias';


@Component({
  selector: 'app-remote-entry',
  imports: [CommonModule, BuscarGuiasComponent],
  template: `<app-BuscarGuias></app-BuscarGuias>`,
  standalone: true
})
export class RemoteEntry {}
