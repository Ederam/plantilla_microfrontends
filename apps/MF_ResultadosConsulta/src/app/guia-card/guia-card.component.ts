import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-guia-card',
  imports: [CommonModule],
  templateUrl: './guia-card.component.html',
  styleUrls: ['./guia-card.component.scss']
})
export class GuiaCardComponent {
  @Input() guia: any;
  @Input() expandida = false;
}
