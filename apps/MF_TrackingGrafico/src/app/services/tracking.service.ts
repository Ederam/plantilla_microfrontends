import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment.development';
import { MotivoIntentoEntregaResponse, TrackingResponse } from '../interfaces/tracking.interfaces';

/**
 * Servicio encargado de obtener la información de tracking.
 *
 */
@Injectable({ providedIn: 'root' })
export class TrackingService {
  private apiUrl = `${environment.UrlMicroServicioTracking}`;
  private apiUrlEstadoTracking = `${environment.UrlMicroServicioTracking}EstadoTracking/ObtenerEstadoTracking?numeroGuia`;
  private apiUrlPrimerIntento = `${environment.UrlMicroServicioTracking}IntentosEntrega/ObtenerPrimerIntentoEntrega?numeroGuia`;
  private http = inject(HttpClient);

  /**
   * Obtiene la información de tracking para un número de guía.
   *
   * @param numeroGuia Número de guía del envío.
   * @returns Observable con la respuesta del tracking.
   */
  obtenerTracking(numeroGuia: string): Observable<TrackingResponse> {
    return this.http.get<TrackingResponse>(`${this.apiUrlEstadoTracking}=${numeroGuia}`);
  }

  /**
   * Obtien el motivo del primer intento de entrega para una guía específica.
   * @param numeroGuia
   * @returns
   */
  obtenerMotivoPrimerIntento(
    numeroGuia: string
  ): Observable<MotivoIntentoEntregaResponse> {
    console.log('url a enviar', `${this.apiUrlPrimerIntento}=${numeroGuia}`);
    return this.http.get<MotivoIntentoEntregaResponse>(`${this.apiUrlPrimerIntento}=${numeroGuia}`);
  }  
}
