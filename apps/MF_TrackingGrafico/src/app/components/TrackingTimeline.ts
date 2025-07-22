import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';
import { TrackingEtapasService } from '../services/tracking-etapas.service';
import { TrackingService } from '../services/tracking.service';

import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosTracking';

@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './TrackingTimeline.html', // 👈 Usamos template externo
  styleUrl: './TrackingTimeline.css',
})
export class TrackingTimeline implements OnInit {
  etapas: Etapa[] = [];
  ultimaEtapaConFechaIndex = 0;

  private trackingService = inject(TrackingService);
  private etapasService = inject(TrackingEtapasService);
  private guiaRecibida = "1003";

  private bus = inject(MessageBusService);

  ngOnInit(): void {
     /*Obtiene la gua que viene del tracking */
      this.bus.handle('MF_TrackingGrafico:guiaConsultar', async (payload) => {
      this.guiaRecibida =  (payload as any).guia;      
    });

    this.trackingService.obtenerTracking(this.guiaRecibida).subscribe({
      next: (response) => {
        if (!response.operacionExitosa || !response.resultado) {
          console.error(
            'Error en la respuesta:',
            response.mensaje || response.errores
          );
          return;
        }
        const resultado: TrackingResultado = response.resultado;
        const estado = resultado.estado as EstadoTracking;

        // ajuste de data para probar caso de entrega fallida
        resultado.viajando = '';
        resultado.bodegaDestino = '';
        resultado.primerIntento = '';
        console.log('Estado del tracking:', estado, 'Resultado:', resultado);
        

        this.etapas = this.etapasService.construirEtapas(estado, resultado);
        this.ultimaEtapaConFechaIndex =
          this.etapasService.obtenerIndiceUltimaEtapaConFecha(this.etapas);
          console.log('Etapas generadas:', this.etapas);
          console.log('Última etapa con fecha:', this.ultimaEtapaConFechaIndex);

      },
      error: (err) => console.error('Error HTTP:', err),
    });
  }
  async verHistorial(): Promise<void> {
    const confi: { MF_Mostrar: string, accion: string } = {
        MF_Mostrar: "MF_HistorialDetallado",
        accion: "MF_HistorialDetallado:BuscarHistorial"
      };

      const objEnviar: { guia: string } = {
        guia: this.guiaRecibida,
      };

      await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { config: confi, data: objEnviar });
  }
}
