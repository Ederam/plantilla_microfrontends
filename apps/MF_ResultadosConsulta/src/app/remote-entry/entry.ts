import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListaGuiasComponent } from '../lista-guias/lista-guias.component';

@Component({
  selector: 'app-remote-entry-tracking',
  imports: [CommonModule, ListaGuiasComponent],
  template: `<app-lista-guias></app-lista-guias>`,
  standalone: true
})
export class RemoteEntry {}
