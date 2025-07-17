import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NxWelcome } from './nx-welcome';

@Component({
  imports: [CommonModule, NxWelcome],
  selector: 'app-MF_Mapa-entry',
  template: `<div class="bg-mapa relative h-screen bg-cover bg-center max-sm:bg-mapaResponsive min-h-screen  items-center justify-center px-4"></div>`,
})
export class RemoteEntry {}
