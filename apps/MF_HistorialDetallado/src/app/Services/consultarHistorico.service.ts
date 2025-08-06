import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment.development';

@Injectable({ providedIn: 'root' })
export class ConsultarHistoricoService {
  private baseUrl = `${environment.UrlMicroServicioHistorialDetallado}`;
  constructor(private http: HttpClient) {}

  ConsultarHistorico(guid: string, guia: string): Observable<any> {
    const body = { guid, guia };
    return this.http.post<any>(`${this.baseUrl}HistorialDetallado`, body);
  }
}
