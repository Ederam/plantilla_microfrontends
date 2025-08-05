import { Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  EntregaFallidaService,
  DetalleEntregaFallida,
} from '../../Services/entrega-fallida.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

@Component({
  selector: 'mi-org-entrega-fallida',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './entrega-fallida.html',
  styleUrl: './entrega-fallida.css',
})
export class EntregaFallida implements OnInit {
  private entregaFallidaService = inject(EntregaFallidaService);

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
          }); // Ej: 04:32 p. m.
          console.log(
            'Fecha formateada:',
            this.soloFecha + ' Hora:',
            this.soloHora
          );
          //comodeberian quedar los datos
          // fechaIntento: '17/02/2024',
          // hora: '08:04 a.m.',
        }

        console.log('📦 Detalle entrega fallida:', this.detalle);

        console.log(
          'continua en  componente EntregaFallida',
          this.guiaRecibida
        );
        // if (this.guiaRecibida) {
        //   console.log('guia para otenerdetalle:', this.guiaRecibida);
        //   this.cargarDetalle();
        // }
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
        }
      }
    );

    // this.cargarDetalle();
  }

  private cargarDetalle(): void {
    this.entregaFallidaService.obtenerDetalle(this.guiaRecibida).subscribe({
      next: (detalle) => {
        this.detalle = detalle;

        // // EXTRAER solo el nombre del archivo de la URL
        // const nombreArchivo = this.extraerNombreArchivo(detalle.evidenciaUrl);

        // // Solicitar el blob
        // this.entregaFallidaService.getImagen(nombreArchivo).subscribe({
        //   next: (blob) => {
        //     this.imagenBlobUrl = URL.createObjectURL(blob);
        //   },
        //   error: (err) => {
        //     console.error('Error cargando imagen:', err);
        //   },
        // });

        // Cargar imagen como blob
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

  private extraerNombreArchivo(url: string): string {
    return url.split('/').pop() ?? '';
  }
}
