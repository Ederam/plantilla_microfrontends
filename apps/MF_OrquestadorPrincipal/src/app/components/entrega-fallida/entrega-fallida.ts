import { Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  EntregaFallidaService,
  DetalleEntregaFallida,
} from '../../Services/entrega-fallida.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from 'apps/MF_TrackingGrafico/src/app/services/tracking.service';

@Component({
  selector: 'mi-org-entrega-fallida',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './entrega-fallida.html',
  styleUrl: './entrega-fallida.css',
})
export class EntregaFallida implements OnInit {
  private entregaFallidaService = inject(EntregaFallidaService);
  private trackingService = inject(TrackingService);

  detalle?: DetalleEntregaFallida;
  imagenBlobUrl: string = '';
  private guiaRecibida = '';
  private fechaIntento = '';
  private soloFecha = '';
  private soloHora = '';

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

          /*const fechaObj = new Date(this.fechaIntento);

          // Guardamos formateado para mostrar en vista
          this.soloFecha = fechaObj.toLocaleDateString('es-CO'); // Ej: 23/03/2017
          this.soloHora = fechaObj.toLocaleTimeString('es-CO', {
            hour: '2-digit',
            minute: '2-digit',
          });*/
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

          console.log(
            'Detalle actualizado con datos del intento:',
            this.detalle
          );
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
}
