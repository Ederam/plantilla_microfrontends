import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from '../../../environments/environment';
import { Observable } from "rxjs";
import { RespuestaGenerarEtiqueta } from "../interfaces/consulta-guias.interface";

@Injectable({
  providedIn: 'root'
})
export class ComprobanteEnvioService {
  private http = inject(HttpClient);
  private apiUrlConsultaGuias = `${environment.baseUrlConsultaGuias}`;

  /**
   * Generar etiqueta para una guía específica.
   * @param idConsulta Identificador de la consulta.
   */
  generarEtiqueta(idConsulta: string, numeroGuia: string): Observable<RespuestaGenerarEtiqueta> {
    const urlGuias = `${this.apiUrlConsultaGuias}/InformacionDetallada/GenerarEtiqueta`;
    return this.http.post<RespuestaGenerarEtiqueta>(urlGuias, { idConsulta, numeroGuia });
  }

}



