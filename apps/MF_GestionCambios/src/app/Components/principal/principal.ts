import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

@Component({
  selector: 'app-principal-gestionCambios',
  imports: [CommonModule],
  templateUrl: './principal.html',
  styleUrl: './principal.css',
})
export class Principal {
  constructor(private bus: MessageBusService) {}
  ngOnInit() {
    alert("entrando al MF_GestionCambios");
    this.bus.handle('MF_ValidacionID:validEstGuia', async (payload) => {
      const guia = (payload as any).data.guia;
      console.log("guia: ", guia);
    });
  }
}
