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
        console.log(
          'Acción recibida desde tracking para entrega fallida:',
          payload
        );
        this.guiaRecibida = payload.data.guia;
        this.fechaIntento = payload.data.fechaIntento || '';
        console.log(
          'Guía recibida:',
          this.guiaRecibida + ' Fecha de intento:',
          this.fechaIntento
        );

        //ajustar y separa fecha de hora
        // Si viene en formato ISO: "2017-03-23T16:32:14.907"
        if (this.fechaIntento) {
          const fechaObj = new Date(this.fechaIntento);

          // Guardamos formateado para mostrar en vista
          this.soloFecha = fechaObj.toLocaleDateString('es-CO'); // Ej: 23/03/2017
          this.soloHora = fechaObj.toLocaleTimeString('es-CO', {
            hour: '2-digit',
            minute: '2-digit',
          });
          console.log(
            'Fecha formateada:',
            this.soloFecha + ' Hora:',
            this.soloHora
          );
        }

        console.log('📦 Detalle entrega fallida:', this.detalle);

        console.log(
          'continua en  componente EntregaFallida',
          this.guiaRecibida
        );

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
            evidenciaUrl: '', // lo dejamos vacío porque usamos el blob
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
          // url swagger  http://localhost:5246/serviciostracking/api/v1/IntentosEntrega/ObtenerPrimerIntentoEntrega?numeroGuia=700012414390
          /*Objeto devuelto
        {
          "operacionExitosa": true,
          "mensaje": null,
          "errores": [],
          "resultado": {
            "fila": 1,
            "ciudadDestino": "QUIBDO\\CHOC\\COL",
            "motivoIntento": "REHUSADO / NO PAGARON EL ALCOBRO",
            "fechaIntento": "2017-03-23T16:32:14.907"
        }
}
         */
          console.log('Obteniendo motivo del primer intento de entrega...');
          this.obtenerMotivoPrimerIntento();
          // this.entregaFallidaService.getImagen(this.guiaRecibida).subscribe({
          //   next: (blob) => {
          //     this.imagenBlobUrl = URL.createObjectURL(blob);
          //   },
          //   error: (err) => {
          //     console.error('Error cargando imagen:', err);
          //   },
          // });
        }
      }
    );
  }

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

        // Cargar Motivo y Destino de servicio de Tracking
        // url swagger  http://localhost:5246/serviciostracking/api/v1/IntentosEntrega/ObtenerPrimerIntentoEntrega?numeroGuia=700012414390
        /*Objeto devuelto
        {
          "operacionExitosa": true,
          "mensaje": null,
          "errores": [],
          "resultado": {
            "fila": 1,
            "ciudadDestino": "QUIBDO\\CHOC\\COL",
            "motivoIntento": "REHUSADO / NO PAGARON EL ALCOBRO",
            "fechaIntento": "2017-03-23T16:32:14.907"
        }
}
         */
        this.entregaFallidaService.getImagen(this.guiaRecibida).subscribe({
          next: (blob) => {
            this.imagenBlobUrl = URL.createObjectURL(blob);
          },
          error: (err) => {
            console.error('Error cargando imagen:', err);
          },
        });
        //metodo de Tracking
        /*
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
              {
                data: {
                  guia: this.guiaRecibida,
                  estado: estado,
                  fechaIntento:
                    this.etapas[this.ultimaEtapaConFechaIndex].fecha,
                },
              }
            );
          },
          error: (err) => console.error('Error HTTP:', err),
        });*/
      },
      error: (err) => {
        console.error('Error obteniendo detalle entrega fallida:', err);
      },
    });
  }

  /**
   * Obtiene el motivo del primer intento de entrega
   */
  private obtenerMotivoPrimerIntento(): void {
    console.log('Obteniendo data de obtenerMotivoPrimerIntento()...');

    this.trackingService
      .obtenerMotivoPrimerIntento(this.guiaRecibida)
      .subscribe({
        next: (response) => {
          console.log('Respuesta del primer intento:', response);

          if (!response.operacionExitosa || !response.resultado) return;

          const resultado = response.resultado;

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

  /*private obtenerMotivoPrimerIntento(): void {
    console.log('Obteniendo data de obtenerMotivoPrimerIntento()...');

    this.trackingService
      .obtenerMotivoPrimerIntento(this.guiaRecibida)
      .subscribe({
        next: (response) => {
          console.log('Respuesta del primer intento:', response);

          if (!response.operacionExitosa || !response.resultado) return;

          const resultado = response.resultado;

          // ✅ Validamos que detalle ya exista
          if (!this.detalle) {
            this.detalle = {
              guia: this.guiaRecibida,
              motivo: resultado.motivoIntento ?? '',
              destino: resultado.ciudadDestino ?? '',
              origen: '', // puedes completarlo si lo tienes
              fechaCreacion: '',
              fechaEstimada: '',
              fechaIntento: this.soloFecha,
              hora: this.soloHora,
              evidenciaUrl: '',
            };
          } else {
            // ✅ Complementamos si ya existía
            this.detalle.motivo =
              resultado.motivoIntento ?? this.detalle.motivo;
            this.detalle.destino =
              resultado.ciudadDestino ?? this.detalle.destino;
          }

          console.log(
            '✅ Detalle actualizado con motivo y destino:',
            this.detalle
          );
        },
        error: (err) => console.error('Error HTTP:', err),
      });
  }*/

  private extraerNombreArchivo(url: string): string {
    return url.split('/').pop() ?? '';
  }
}
