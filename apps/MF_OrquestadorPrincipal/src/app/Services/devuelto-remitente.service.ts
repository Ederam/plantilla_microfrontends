import { environment } from '../../../environments/environment';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResultadoDevueltoRemitente } from '../interfaces/resultado-devuelto-remitente.interface';
import { Respuesta } from '../interfaces/respuesta.interface';
import { ResultadoIntentoEntrega } from '../interfaces/resultado-intento-entrega.interface';

@Injectable({
  providedIn: 'root',
})
export class DevueltoRemitenteService {
  private http = inject(HttpClient);
  private apiUrlDevueltoRemitente = `${environment.baseUrlDevueltoRemitente}`;
  private apiUrlIntentoEntrega = `${environment.baseUrlIntentoEntrega}`;

  /**
   * Obtiene información del servicio Devuelto al remitente de las guías asociadas a un idConsulta (GUID)
   */
  obtenerInfoDevueltoRemitente(
    numeroGuia: string
  ): Observable<Respuesta<ResultadoDevueltoRemitente>> {
    const url = `${this.apiUrlDevueltoRemitente}/DevolucionEntrega/ObtenerDevolucionEntrega?numeroGuia=${numeroGuia}`;
    return this.http.get<Respuesta<ResultadoDevueltoRemitente>>(url);
  }
  /**
   * Obtiene información del servicio Intentos de entrega por id de la guia para el segundo intento
   */
  obtenerPrimerIntentoEntrega(
    numeroGuia: string
  ): Observable<Respuesta<ResultadoIntentoEntrega>> {
    const url = `${this.apiUrlIntentoEntrega}/IntentosEntrega/ObtenerPrimerIntentoEntrega?numeroGuia=${numeroGuia}`;
    return this.http.get<Respuesta<ResultadoIntentoEntrega>>(url);
  }

  /**
   * Obtiene información del servicio Intentos de entrega por id de la guia para el segundo intento
   */
  obtenerSegundoIntentoEntrega(
    numeroGuia: string
  ): Observable<Respuesta<ResultadoIntentoEntrega>> {
    const url = `${this.apiUrlIntentoEntrega}/IntentosEntrega/ObtenerSegundoIntentoEntrega?numeroGuia=${numeroGuia}`;
    return this.http.get<Respuesta<ResultadoIntentoEntrega>>(url);
  }
}