import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';
import { TrackingEtapasService } from '../services/tracking-etapas.service';
import { TrackingService } from '../services/tracking.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosTracking';
import { EtapaEstado } from '../enums/etapa.enum';

/**
 * Componente que representa la línea de tiempo del tracking de un envío.
 *
 * Escucha eventos de otros microfrontends para recibir un número de guía,
 * consulta la información del tracking y construye visualmente las etapas
 * en base al estado recibido.
 */
@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './TrackingTimeline.html',
  styleUrl: './TrackingTimeline.css',
})
export class TrackingTimeline implements OnInit {
  /** Lista de etapas que conforman la línea de tiempo */
  etapas: Etapa[] = [];

  /** Índice de la última etapa que tiene fecha asignada */
  ultimaEtapaConFechaIndex = 0;
  etapaEstadoEnum = EtapaEstado; // para usarlo en el HTML

  /** Servicio para obtener datos de tracking */
  private trackingService = inject(TrackingService);
  private etapasService = inject(TrackingEtapasService);
  /** Bus de mensajes para comunicación entre microfrontends */
  private bus = inject(MessageBusService);
  /** Número de guía recibido desde otro microfrontend */
  private guiaRecibida = '';

  /**
   * Suscribe a eventos del bus para recibir la guía
   * y dispara la obtención de datos de tracking.
   */
  ngOnInit(): void {
    this.bus.handle('MF_TrackingGrafico:guiaConsultar', async (payload) => {
      this.guiaRecibida = (payload as any).guia;
      this.obtenerTracking();
    });
  }

  /**
   * Obtiene la información de tracking de la guía actual
   * y construye la línea de tiempo.
   */
  private obtenerTracking(): void {
    this.trackingService.obtenerTracking(this.guiaRecibida).subscribe({
      next: async (response) => {
        if (!response.operacionExitosa || !response.resultado) return;

        const resultado: TrackingResultado = response.resultado;
        const estado = resultado.estado as EstadoTracking;

        this.etapas = this.etapasService.construirEtapas(estado, resultado);
        this.ultimaEtapaConFechaIndex =
          this.etapasService.obtenerIndiceUltimaEtapaConFecha(this.etapas);
        // console.log('this.ultimaEtapaConFechaIndex:', this.ultimaEtapaConFechaIndex);
        // console.log('Etapas construidas:', this.etapas);
        // console.log('Etapa final con fecha:', this.etapas[this.ultimaEtapaConFechaIndex]);
        // console.log('fecha de ultima etapa:', this.etapas[this.ultimaEtapaConFechaIndex].fecha);
        
        


        // 👇 Enviar datos a otros microfrontends
        // this.bus.request('MF_TrackingGrafico:trackingListo', {
        //   guia: this.guiaRecibida,
        //   estado,
        //   etapas: this.etapas,
        //   ultimaEtapaIndex: this.ultimaEtapaConFechaIndex,
        // });

        // //

        await this.bus.request<RespuestaDto>(
          'EntregaFallida:mostrarEntregaFallida',
          { data: { guia: this.guiaRecibida, estado: estado ,fechaIntento: this.etapas[this.ultimaEtapaConFechaIndex].fecha} }
        );
      },
      error: (err) => console.error('Error HTTP:', err),
    });
  }

  /**
   * Lanza la acción para abrir el historial detallado del envío.
   */
  async verHistorial(): Promise<void> {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      {
        accion: 'MF_HistorialDetallado:BuscarHistorial',
        data: { guia: this.guiaRecibida },
      }
    );
  }
}
