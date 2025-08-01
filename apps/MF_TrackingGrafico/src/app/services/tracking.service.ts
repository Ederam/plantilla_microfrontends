import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment.development';
import { TrackingResponse } from '../interfaces/tracking.interfaces';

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
}
