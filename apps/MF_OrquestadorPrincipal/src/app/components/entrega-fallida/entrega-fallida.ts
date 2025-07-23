import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mi-org-entrega-fallida',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './entrega-fallida.html',
  styleUrl: './entrega-fallida.css',
})
export class EntregaFallida {
  @Input() guia = '';
  @Input() fechaIntento = '';
}
