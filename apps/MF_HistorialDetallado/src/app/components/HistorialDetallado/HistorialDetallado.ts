import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';


@Component({
  selector: 'app-historial-detallado',
  imports: [CommonModule],
  templateUrl: './HistorialDetallado.html',
  styleUrl: './HistorialDetallado.css',
})
export class HistorialDetallado {
  constructor(private bus: MessageBusService) {}
  ngOnInit(): void {
    this.bus.handle('MF_HistorialDetallado:BuscarHistorial', async (payload) => {
      console.log("payload buscar historial: ", payload);
    });

  }
}
