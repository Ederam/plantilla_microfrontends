import { environment } from '../../../environments/environment';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { Observable } from 'rxjs';
import { RespuestaConsultaGuias } from '../interfaces/consulta-guias.interface';
import { Respuesta } from '../interfaces/respuesta.interface';
import { ResultadoReclamoOficina } from '../interfaces/resultado-reclamo-oficina.interface';

@Injectable({
  providedIn: 'root'
})
export class ReclamoOficinaService {
  private http = inject(HttpClient);
  private apiUrlReclamoOficina: string = environment.baseUrlConsultaReclamoOficina;
  private apiUrlConsultaGuias: string = environment.baseUrlConsultaGuias;

  /**
   * Obtiene las guías asociadas a un idConsulta (GUID)
   */
  obtenerGuiasPorConsulta(idConsulta: string): Observable<RespuestaConsultaGuias> {
    const urlGuias = `${this.apiUrlConsultaGuias}/ResultadoConsulta/ConsultarGuias`;
    return this.http.post<RespuestaConsultaGuias>(urlGuias, { idConsulta });
  }

  obtenerInfoEntrega(numeroGuia: string): Observable<Respuesta<ResultadoReclamoOficina>> {
    const url = `${this.apiUrlReclamoOficina}/ReclamarEnOficina?numeroGuia=${numeroGuia}`;
    return this.http.get<Respuesta<ResultadoReclamoOficina>>(url);
  }
}