import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface DetalleEntregaFallida {
  guia: string;
  destino: string;
  motivo: string;
  fechaIntento: string;
  hora: string;
  evidenciaUrl: string;
}

@Injectable({ providedIn: 'root' })
export class EntregaFallidaService {
  /**
   * Obtiene el detalle de un intento fallido de entrega.
   * Aquí está mockeado, pero en producción llamaría al backend.
   */
  obtenerDetalle(guia: string): Observable<DetalleEntregaFallida> {
    const mock: DetalleEntregaFallida = {
      guia,
      destino: 'valor a tomar de mircorfront de guias',
      motivo: 'Pendiente de ver de donde saldra. Intentamos entregar pero en esa dirección no conocen al destinatario.',
      fechaIntento: '',
      hora: '',
      evidenciaUrl: 'assets/imagenes/entrega-fallida.png'
    };
    console.log('Mock de entrega fallida:', mock);
    
    return of(mock);
  }
}
