import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment.development';
import { TrackingResponse } from '../interfaces/tracking.interfaces';

@Injectable({ providedIn: 'root' })
export class TrackingService {
  private apiUrl = `${environment.UrlMicroServicioTracking}`;
  private http = inject(HttpClient);

  /** Obtiene datos de tracking reales desde el API */
  obtenerTracking(numeroGuia: string): Observable<TrackingResponse> {
    return this.http.get<TrackingResponse>(`${this.apiUrl}=${numeroGuia}`);
  }
}
