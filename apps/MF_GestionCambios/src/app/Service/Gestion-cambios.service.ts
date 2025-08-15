import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { OpcionAccion, TipoDireccion } from '../Modelos/ModelosGestionCambios';
import { environment } from '../enviroments/environment.development';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class GestionCambiosService {
  private baseUrl = `${environment.UrlMicroServicioCambios}`;
  constructor(private http: HttpClient) {}

  obtenerOpciones(): Observable<OpcionAccion[]> {
    return this.http.get<OpcionAccion[]>(
      `${this.baseUrl}${'Cambios/ConsultarTiposDevolucion'}`
    );
  }

  ObtenerTipoDireccion(): Observable<TipoDireccion[]> {
    return this.http.get<any>(
      `${this.baseUrl}${'Cambios/ConsultarTipoDireccion'}`
    );
  }

  ValidarMotivoPrimerIntento(ObjetoMotivo: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${'Cambios/ConsultarConfiguracionPorMotivo'}`,
      ObjetoMotivo
    );
  }

  GuardarCambioDireccion(ObjetoCambios: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${'Cambios/GestionarCambioDireccion'}`,
      ObjetoCambios
    );
  }

  ConsultarDirecciones(guid: string, numeroguia: string): Observable<any> {
    return this.http.get<any>(
      `${
        this.baseUrl
      }${'Cambios/ConsultarDirecciones?guid='}${guid}&numeroguia=${numeroguia}`
    );
  }

  GuardarCambioVecino(ObjetoEntregaVecino: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${'CambiosVecino/CambiosEntregaVecino'}`,
      ObjetoEntregaVecino
    );
  }
}
