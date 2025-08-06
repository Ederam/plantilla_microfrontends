import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment.development';

@Injectable({ providedIn: 'root' })
export class ConsultarHistoricoService {
  private http = inject(HttpClient)
  private baseUrl = `${environment.UrlMicroServicioHistorialDetallado}`;
  ConsultarHistorico(guid: string, guia: string): Observable<any> {
    const body = { guid, guia };
    return this.http.post<any>(`${this.baseUrl}HistorialDetallado`, body);
  }
}
