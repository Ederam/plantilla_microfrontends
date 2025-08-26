import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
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
  styleUrl: './TrackingTimeline.scss',
})
export class TrackingTimeline implements OnInit {
  @ViewChild('contenedor') contenedorRef!: ElementRef;
  /** Lista de etapas que conforman la línea de tiempo */
  etapas: Etapa[] = [];

  /** Ýndice de la última etapa que tiene fecha asignada */
  ultimaEtapaConFechaIndex = 0;
  etapaEstadoEnum = EtapaEstado; // para usarlo en el HTML

  /** Servicio para obtener datos de tracking */
  private trackingService = inject(TrackingService);
  private etapasService = inject(TrackingEtapasService);
  /** Bus de mensajes para comunicación entre microfrontends */
  private bus = inject(MessageBusService);
  /** Número de guía recibido desde otro microfrontend */
  private guiaRecibida = '';
  private estadoParaFiltrarCarousel = '';
  private preenvio = false;
  private fechaPreenvio = '';
  mostrarDesvanecerIzquierda = false;
  mostrarDesvanecerDerecha = false;

  resultadoRespuesta: TrackingResultado | undefined;
  /**
   * Suscribe a eventos del bus para recibir la guía
   * y dispara la obtención de datos de tracking.
   */
  ngOnInit(): void {
    this.bus.handle('MF_TrackingGrafico:guiaConsultar', async (payload) => {
      this.guiaRecibida = (payload as any).guia;
      this.preenvio = (payload as any).esPreenvio;
      this.fechaPreenvio = (payload as any).fechaPreenvio;
      this.obtenerTracking();
    });
  }

  ngAfterViewInit() {
    this.alScroll(this.contenedorRef.nativeElement);
  }

  /**
   * genera el blur en los bordes del tracking
   * @param contenedor
   */
  alScroll(contenedor: HTMLElement): void {
    const scrollIzquierda = contenedor.scrollLeft;
    const scrollAncho = contenedor.scrollWidth + 1;
    const clientAncho = contenedor.clientWidth;

    this.mostrarDesvanecerIzquierda = scrollIzquierda > 0;
    this.mostrarDesvanecerDerecha = scrollIzquierda + clientAncho < scrollAncho;
  }
  /**
   * Obtiene la información de tracking de la guía actual
   * y construye la línea de tiempo.
   */
  private obtenerTracking(): void {
    this.trackingService.obtenerTracking(this.guiaRecibida).subscribe({
      next: async (response) => {
        if (!response.operacionExitosa || !response.resultado) return;

        this.resultadoRespuesta = response.resultado;
        //this.preenvio=true;
        if (this.preenvio) {
          this.resultadoRespuesta.porIniciar = this.fechaPreenvio;
        }

        const estado = this.resultadoRespuesta.estado as EstadoTracking;
        this.estadoParaFiltrarCarousel = this.preenvio ? 'pre-envio' : estado;
        /*this.etapas = this.etapasService.construirEtapas(
          estado,
          this.resultadoRespuesta
        );*/
        this.etapas = this.etapasService.construirEtapas(
          estado,
          this.resultadoRespuesta,
          this.preenvio // <-- solo muestra "Por iniciar" cuando es true
        );

        // Calcula SIEMPRE el índice correcto de la última etapa con fecha
        if (this.etapas?.some((e) => e.fecha)) {
          this.ultimaEtapaConFechaIndex =
            this.etapasService.obtenerIndiceUltimaEtapaConFecha(
              this.etapas,
              estado
            );

          // Si necesitas no disparar la entrega fallida cuando está En-Curso, deja este if:
          if (estado !== EstadoTracking.EnCurso) {
            //web
            await this.bus
              .request<RespuestaDto>('EntregaFallida:mostrarEntregaFallida', {
                data: {
                  guia: this.guiaRecibida,
                  fechaIntento:
                    this.etapas[this.ultimaEtapaConFechaIndex].fecha,
                },
              })
              .catch((error) => {
                console.error(error);
              });
            //responsive
            await this.bus.request<RespuestaDto>(
              'MF_OrquestadorPrincipal:guardarGuiaGlobal',
              {
                fechaIntento:
                  this.etapas[this.ultimaEtapaConFechaIndex].fecha,
              }
            );
          }
        }

        await this.ActivarContador();
        this.bus.handle(
          'TrackingTimeLine:EmitirEstadoGuia',
          async (payload: any) => {
            return this.resultadoRespuesta?.estado;
          }
        );
      },
      error: (err) => console.error('Error HTTP:', err),
    });
  }

  /**
   * recibe el del tracking al que ingresa y retorna el porcentaje de avance
   * @param paso
   * @returns string
   */
  calcularAnchoProgreso(paso: number): string {
    const totalEtapas = this.etapas.length;
    if (totalEtapas <= 1) return '0%';
    let stepWidthPercentage;
    switch (paso) {
      case 1: {
        stepWidthPercentage = 100 / (totalEtapas - 1) + 6;
        break;
      }
      case 2: {
        stepWidthPercentage = 100 / (totalEtapas - 1) + 1;
        break;
      }
      case 3: {
        stepWidthPercentage = 100 / (totalEtapas - 1) - 0.5;
        break;
      }
      default: {
        stepWidthPercentage = 100 / (totalEtapas - 1);
        break;
      }
    }
    stepWidthPercentage =
      paso == totalEtapas - 1
        ? 100 / (totalEtapas - 1)
        : 100 / (totalEtapas - 1) + 3;

    return `${paso * stepWidthPercentage}%`;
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

  async ActivarContador() {
    const ActivarcontadorObj: {
      guia: string;
      accionInicioFecha: string | undefined;
      entregado: string;
      estado: string;
    } = {
      guia: this.guiaRecibida,
      accionInicioFecha: this.resultadoRespuesta?.primerIntento ?? undefined,
      entregado: this.resultadoRespuesta?.entregado ?? 'false',
      estado: this.estadoParaFiltrarCarousel,
    };
    await this.bus.request<RespuestaDto>(
      'MF_EvidenciasNovedades:activarContador',
      { data: ActivarcontadorObj }
    );
  }

  esIntento(e: Etapa) {
    return (
      e.estado === this.etapaEstadoEnum.PrimerIntento ||
      e.estado === this.etapaEstadoEnum.DevueltoRemitente
    ); // agrega otros si aplica
  }
}
