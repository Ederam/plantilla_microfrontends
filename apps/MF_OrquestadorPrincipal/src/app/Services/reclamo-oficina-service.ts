import { environment } from '../../../environments/environment';
import { RespuestaEntrega } from '../interfaces/respuesta-entrega-oficina.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { Observable } from 'rxjs';
import { RespuestaConsultaGuias } from '../interfaces/consulta-guias.interface';

@Injectable({
  providedIn: 'root'
})
export class ReclamoOficinaService {
  private http = inject(HttpClient);
  private apiUrlReclamoOficina = `${environment.baseUrlConsultaReclamoOficina}`;
  private apiUrlConsultaGuias = `${environment.baseUrlConsultaGuias}`;

  /**
   * Obtiene las guías asociadas a un idConsulta (GUID)
   */
  obtenerGuiasPorConsulta(idConsulta: string): Observable<RespuestaConsultaGuias> {
    const urlGuias = `${this.apiUrlConsultaGuias}/ResultadoConsulta/ConsultarGuias`;
    console.log('Consultando guías para idConsulta:', idConsulta);
    return this.http.post<RespuestaConsultaGuias>(urlGuias, { idConsulta });
  }

  obtenerInfoEntrega(numeroGuia: string): Observable<RespuestaEntrega> {
    const url = `${this.apiUrlReclamoOficina}/ReclamarEnOficina?numeroGuia=${numeroGuia}`;
    console.log('Consultando información de entrega para guía:', numeroGuia);
    return this.http.get<RespuestaEntrega>(url);
  }



}
