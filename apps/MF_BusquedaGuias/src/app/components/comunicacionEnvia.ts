import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';


@Component({
  selector: 'app-comunicacion-envia',
  imports: [CommonModule],
  templateUrl: './comunicacionEnvia.html',
  styleUrl: './comunicacionEnvia.css',
  standalone: true

})
export class ComunicacionEnvia {
  constructor(private bus: MessageBusService) {}

  buscarGuia() {
    console.log('Entra Buscando guía...');
    this.bus.emit('guia-buscada', { guia: '123456789' });
    console.log('Finaliza Buscando guía...');
  }
}
