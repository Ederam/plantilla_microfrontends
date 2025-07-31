import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';
import { TrackingEtapasService } from '../services/tracking-etapas.service';
import { TrackingService } from '../services/tracking.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosTracking';
import { EtapaEstado } from '../enums/etapa.enum';

@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './TrackingTimeline.html',
  styleUrl: './TrackingTimeline.css',
})
export class TrackingTimeline implements OnInit {
  etapas: Etapa[] = [];
  ultimaEtapaConFechaIndex = 0;
  etapaEstadoEnum = EtapaEstado; // para usarlo en el HTML

  private trackingService = inject(TrackingService);
  private etapasService = inject(TrackingEtapasService);
  private bus = inject(MessageBusService);
  private guiaRecibida = '';

  ngOnInit(): void {
    this.bus.handle('MF_TrackingGrafico:guiaConsultar', async (payload) => {
      this.guiaRecibida = (payload as any).guia;
      this.obtenerTracking();
    });
  }

  private obtenerTracking(): void {
    this.trackingService.obtenerTracking(this.guiaRecibida).subscribe({
      next: (response) => {
        if (!response.operacionExitosa || !response.resultado) return;

        const resultado: TrackingResultado = response.resultado;
        const estado = resultado.estado as EstadoTracking;

        this.etapas = this.etapasService.construirEtapas(estado, resultado);
        this.ultimaEtapaConFechaIndex =
          this.etapasService.obtenerIndiceUltimaEtapaConFecha(this.etapas);
      },
      error: (err) => console.error('Error HTTP:', err)
    });
  }

  async verHistorial(): Promise<void> {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: 'MF_HistorialDetallado:BuscarHistorial', data: { guia: this.guiaRecibida } }
    );
  }
}