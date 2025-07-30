import { environment } from '../../../environments/environment';
import { RespuestaEntrega } from '../interfaces/respuesta-entrega-oficina.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReclamoOficinaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.baseUrlConsultaReclamoOficina}`;

  obtenerInfoEntrega(numeroGuia: string): Observable<RespuestaEntrega> {
    const url = `${this.apiUrl}/ReclamarEnOficina?numeroGuia=${numeroGuia}`;
    return this.http.get<RespuestaEntrega>(url);
  }
}
