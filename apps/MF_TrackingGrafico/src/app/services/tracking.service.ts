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
  private http = inject(HttpClient);

  /**
   * Obtiene la información de tracking para un número de guía.
   *
   * @param numeroGuia Número de guía del envío.
   * @returns Observable con la respuesta del tracking.
   */
  obtenerTracking(numeroGuia: string): Observable<TrackingResponse> {
    return this.http.get<TrackingResponse>(`${this.apiUrl}=${numeroGuia}`);
  }

  /**
   * Obtien el motivo del primer intento de entrega para una guía específica.
   * @param numeroGuia
   * @returns
   */

  obtenerMotivoPrimerIntento(
    numeroGuia: string
  ): Observable<MotivoIntentoEntregaResponse> {
    const url = `http://localhost:5246/serviciostracking/api/v1/IntentosEntrega/ObtenerPrimerIntentoEntrega?numeroGuia=${numeroGuia}`;
    console.log('URL de obtenerMotivoPrimerIntento:', url);
    return this.http.get<MotivoIntentoEntregaResponse>(url);
  }
  /*obtenerMotivoPrimerIntento(numeroGuia: string): Observable<TrackingResponse> {
    //url del swagger     http://localhost:5246/serviciostracking/api/v1/IntentosEntrega/ObtenerPrimerIntentoEntrega?numeroGuia=700012414390
    //url enviada front   http://localhost:5246/serviciostracking/api/v1/EstadoTracking?numeroGuia=700012414390
    //url del environment http://localhost:5246/serviciostracking/api/v1/EstadoTracking?numeroGuia
    //return this.http.get<TrackingResponse>(`${this.apiUrl}=${numeroGuia}`);
    let url = `http://localhost:5246/serviciostracking/api/v1/EstadoTracking?numeroGuia=${numeroGuia}`;
    console.log('URL de obtenerMotivoPrimerIntento:', url);
    return this.http.get<TrackingResponse>(`http://localhost:5246/serviciostracking/api/v1/IntentosEntrega/ObtenerPrimerIntentoEntrega?numeroGuia=${numeroGuia}`);
  }*/
}
