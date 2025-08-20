import { Component, HostListener, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  EntregaFallidaService,
  DetalleEntregaFallida,
} from '../../Services/entrega-fallida.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from 'apps/MF_TrackingGrafico/src/app/services/tracking.service';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { RespuestaDto } from '../../modelos/modelosOrquestador';
import { EntregaFallidaBusGateway } from '../../Services/entrega-fallida-bus.gateway'; 


@Component({
  selector: 'mi-org-entrega-fallida',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './entrega-fallida.html',
  styleUrl: './entrega-fallida.css',
})
export class EntregaFallida implements OnInit {

  constructor(
    // ...
    private gateway: EntregaFallidaBusGateway
  ) {}

  private entregaFallidaService = inject(EntregaFallidaService);
  private trackingService = inject(TrackingService);

  detalle = {
    guia: '',
    destino: '',
    motivo: '',
    fechaIntento: '',
    hora: '',
    evidenciaUrl: '',
    origen: '',
    fechaEstimada: '',
    fechaCreacion: '',
  };
  imagenBlobUrl: string = '';
  private guiaRecibida = '';
  private fechaIntento = '';
  private soloFecha = '';
  private soloHora = '';
  isMobile = false;
  mostrarTrackingMobile = false;
  mostrarTrackingDesktop = false;
  mostrarImagenes = false;
  private Destino = '';
  private bus = inject(MessageBusService);

  ngOnInit(): void {
    this.bus.handle(
      'EntregaFallida:mostrarEntregaFallida',
      async (payload: any) => {
        this.guiaRecibida = payload.data.guia;
        this.fechaIntento = payload.data.fechaIntento || '';

        //ajustar y separa fecha de hora
        // Si viene en formato ISO: "2017-03-23T16:32:14.907"
        if (this.fechaIntento) {
          const { fecha, hora } = this.formatearFechaHora(this.fechaIntento);
          this.soloFecha = fecha;
          this.soloHora = hora;
        }

        if (this.guiaRecibida) {
          this.detalle = {
            guia: this.guiaRecibida,
            motivo: payload.data.motivo || '',
            destino: payload.data.destino || '',
            origen: payload.data.origen || '',
            fechaCreacion: payload.data.fechaCreacion || '',
            fechaEstimada: payload.data.fechaEstimada || '',
            fechaIntento: this.soloFecha,
            hora: this.soloHora,
            evidenciaUrl: '',
          };

          // Cargar la imagen
          this.entregaFallidaService.getImagen(this.guiaRecibida).subscribe({
            next: (blob) => {
              this.imagenBlobUrl = URL.createObjectURL(blob);
            },
            error: (err) => {
              console.error('Error cargando imagen:', err);
            },
          });

          // Cargar Motivo y Destino de servicio de Tracking
          this.obtenerMotivoPrimerIntento();
        }
      }
    );

    // Obtner desde Card el Destino 'MF_Orquestador_EntregaFallida:destinoGuiaCardGlobal',
    // this.bus.handle(
    //   'MF_Orquestador_EntregaFallida:destinoGuiaCardGlobal',
    //   async (payload: any) => {
    //     console.log('Payload en Entrega Fallida desde Lista de guias:', payload.data);        
    //     console.log('Destino recibido en Entrega Fallida desde Lista de guias:', payload.data.destino);
        
    //     this.guiaRecibida = payload.data.guia;
    //     this.Destino = payload.data.Destino || '';

    //     /*
    //     //ajustar y separa fecha de hora
    //     // Si viene en formato ISO: "2017-03-23T16:32:14.907"
    //     if (this.fechaIntento) {
    //       const { fecha, hora } = this.formatearFechaHora(this.fechaIntento);
    //       this.soloFecha = fecha;
    //       this.soloHora = hora;
    //     }

    //     if (this.guiaRecibida) {
    //       this.detalle = {
    //         guia: this.guiaRecibida,
    //         motivo: payload.data.motivo || '',
    //         destino: payload.data.destino || '',
    //         origen: payload.data.origen || '',
    //         fechaCreacion: payload.data.fechaCreacion || '',
    //         fechaEstimada: payload.data.fechaEstimada || '',
    //         fechaIntento: this.soloFecha,
    //         hora: this.soloHora,
    //         evidenciaUrl: '',
    //       };

    //       // Cargar la imagen
    //       this.entregaFallidaService.getImagen(this.guiaRecibida).subscribe({
    //         next: (blob) => {
    //           this.imagenBlobUrl = URL.createObjectURL(blob);
    //         },
    //         error: (err) => {
    //           console.error('Error cargando imagen:', err);
    //         },
    //       });

    //       // Cargar Motivo y Destino de servicio de Tracking
    //       this.obtenerMotivoPrimerIntento();
    //     }*/
    //   }
    // );

    this.gateway.destinoSeleccionado$.subscribe((info) => {
      if (!info) return;
      console.log('[EntregaFallida] Destino recibido via gateway:', info);
      this.guiaRecibida = info.guia;
      this.detalle.destino = info.destino;
      // aquí ya puedes seguir con tu lógica (cargar imagen, etc.)
    });

  }

  @HostListener('window:resize', [])
  onResize() {
    this.checkScreenSize();
    this.updateFlags();
  }
  /*
  private cargarDetalle(): void {
    this.entregaFallidaService.obtenerDetalle(this.guiaRecibida).subscribe({
      next: (detalle) => {
        this.detalle = detalle;

        // Cargar imagen como blob desde el servicio de Evidencias
        this.entregaFallidaService.getImagen(this.guiaRecibida).subscribe({
          next: (blob) => {
            this.imagenBlobUrl = URL.createObjectURL(blob);
          },
          error: (err) => {
            console.error('Error cargando imagen:', err);
          },
        });
        
        this.entregaFallidaService.getImagen(this.guiaRecibida).subscribe({
          next: (blob) => {
            this.imagenBlobUrl = URL.createObjectURL(blob);
          },
          error: (err) => {
            console.error('Error cargando imagen:', err);
          },
        });        
      },
      error: (err) => {
        console.error('Error obteniendo detalle entrega fallida:', err);
      },
    });
  }
*/
  /**
   * Obtiene el motivo del primer intento de entrega
   */
  private obtenerMotivoPrimerIntento(): void {
    this.trackingService
      .obtenerMotivoPrimerIntento(this.guiaRecibida)
      .subscribe({
        next: (response) => {
          if (!response.operacionExitosa || !response.resultado) return;

          const resultado = response.resultado;

          this.bus.handle(
            'MF_EntregaFallida:obtenerMotivoPrimerIntento',
            async (payload: any) => {
              const idGuia = this.guiaRecibida;
              const motivo = resultado.idMotivoGuia;
              console.log('Motivo', resultado.idMotivoGuia);
              return motivo;
            }
          );

          if (!this.detalle) {
            // Creamos detalle si no existe aún
            this.detalle = {
              guia: this.guiaRecibida,
              motivo: resultado.motivoIntento ?? '',
              destino: resultado.ciudadDestino ?? '',
              origen: '',
              fechaCreacion: '',
              fechaEstimada: '',
              fechaIntento: this.soloFecha,
              hora: this.soloHora,
              evidenciaUrl: '',
            };
          } else {
            // Si ya existe, lo completamos
            this.detalle.motivo =
              resultado.motivoIntento ?? this.detalle.motivo;
            this.detalle.destino =
              resultado.ciudadDestino ?? this.detalle.destino;
            if (!this.detalle.fechaIntento && resultado.fechaIntento) {
              const fechaObj = new Date(resultado.fechaIntento);
              this.detalle.fechaIntento = fechaObj.toLocaleDateString('es-CO');
              this.detalle.hora = fechaObj.toLocaleTimeString('es-CO', {
                hour: '2-digit',
                minute: '2-digit',
              });
            }
          }
        },
        error: (err) => {
          console.error('Error al obtener motivo del intento:', err);
        },
      });
  }

  private extraerNombreArchivo(url: string): string {
    return url.split('/').pop() ?? '';
  }

  private formatearFechaHora(fechaISO: string): {
    fecha: string;
    hora: string;
  } {
    const fechaObj = new Date(fechaISO);
    return {
      fecha: fechaObj.toLocaleDateString('es-CO'),
      hora: fechaObj.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  }


    private checkScreenSize() {
    // Tailwind md breakpoint = 768px
    const width = window.innerWidth;
    this.isMobile = width < 768;
    this.mostrarTrackingMobile = this.isMobile;
    this.mostrarTrackingDesktop = !this.isMobile;
    if(this.isMobile) {
    this.activarContadorResponsive();
    }
  }

  updateFlags() {
    const width = window.innerWidth;
    this.isMobile = width <= 768;
  }

  AbrirPopUp() {
    const urlParams = new URLSearchParams(window.location.search);
    const emp = urlParams.get('emp') ?? '';
    const objEnviar: { guia: string; guid: string; accion: string } = {
      guia: '1234567',
      guid: emp,
      accion: 'MF_GestionCambios',
    };
  }


  async activarContadorResponsive(){
    // const urlParams = new URLSearchParams(window.location.search);
    //     const emp = urlParams.get('emp') ?? '';
    //     const objEnviar: {activar:boolean;accion: string } = {
    //       activar: true,
    //       accion: 'MF_GestionCambios',
    //     };
    //     await this.bus.request<RespuestaDto>(
    //       'MF_OrquestadorPrincipal:accionadorMF',
    //       { accion: 'MF_EvidenciasNovedades:ActivarContadorResponsive', data: objEnviar }
    //     );
      const ActivarcontadorObj: { guia: string, accionInicioFecha: string | undefined, entregado: string} =
        {
          guia: this.guiaRecibida,
          accionInicioFecha: 'accionInicioFecha',
          entregado: 'false',
        }
        await this.bus.request<RespuestaDto>(
          'MF_EvidenciasNovedades:ActivarContadorResponsive',
          { data: ActivarcontadorObj }
        );
  }
}