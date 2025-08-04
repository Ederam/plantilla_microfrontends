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
  guiaRecibida = '123456'; // Ejemplo
  detalle?: DetalleEntregaFallida;
  imagenBlobUrl: string = '';

  ngOnInit(): void {
    this.cargarDetalle();
  }

  private cargarDetalle(): void {
    //console.log('📦 Cargando detalle de entrega fallida para la guía:', this.guiaRecibida);
    
    
    // this.entregaFallidaService.obtenerDetalle(this.guiaRecibida).subscribe({
    //   next: (data) => {
    //     this.detalle = data;
    //     console.log('📦 Detalle entrega fallida:', this.detalle);
    //   },
    //   error: (err) => console.error('❌ Error cargando entrega fallida:', err),
    // });

    this.entregaFallidaService.obtenerDetalle(this.guiaRecibida).subscribe({
      next: (detalle) => {
        this.detalle = detalle;

        // EXTRAER solo el nombre del archivo de la URL
        const nombreArchivo = this.extraerNombreArchivo(detalle.evidenciaUrl);

        // Solicitar el blob
        //this.entregaFallidaService.getImagen(nombreArchivo).subscribe({
        //   este es el endpoint que funciona
        // http://localhost:5250/Evidencias/api/v1/Imagenes/ObtenerImagen?numeroGuia=700012166938
        // de tracking return this.http.get<TrackingResponse>(`${this.apiUrl}=${numeroGuia}`);
        this.entregaFallidaService.getImagen(nombreArchivo).subscribe({          
          next: (blob) => {
            //console.log('Ver si la imagen tien algun valor::: ',this.imagenBlobUrl);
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
