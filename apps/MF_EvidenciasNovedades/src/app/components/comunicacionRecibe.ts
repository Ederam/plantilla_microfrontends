import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

@Component({
  selector: 'app-comunicacion-recibe',
  imports: [CommonModule],
  templateUrl: './comunicacionRecibe.html',
  styleUrl: './comunicacionRecibe.css',
  standalone: true
})
export class ComunicacionRecibe {
  constructor(private bus: MessageBusService) {}
  @Input() guia: string = '';

  ngOnInit() {
    console.log("Recibiendo guía...");
    this.bus.on('guia-buscada').subscribe((data) => {
      console.log("Recibiendo guía. ENTRA");
      this.guia = data.guia;
    });
  }
}
