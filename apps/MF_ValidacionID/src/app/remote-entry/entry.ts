import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShellComponent} from '../components/shell/shell.component'

@Component({
  imports: [CommonModule,ShellComponent],
  selector: 'app-mf-validacionid-entry',
  template: `<app-shell></app-shell>`,
})
export class RemoteEntry {}
