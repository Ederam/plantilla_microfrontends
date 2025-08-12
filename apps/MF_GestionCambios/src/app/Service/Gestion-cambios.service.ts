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
      `${this.baseUrl}${'ConsultarTiposDevolucion'}`
    );
    // const opciones = [
    //   { id: 1, nombre: 'Cambiar dirección', claveBackend: 'cambioDireccion' },
    //   { id: 2, nombre: 'Entrega a un vecino', claveBackend: 'entregaAVecino' },
    //   { id: 3, nombre: 'Rechazar envío', claveBackend: 'devolverRemitente' },
    //   {
    //     id: 4,
    //     nombre: 'Aceptar nuevo intento de entrega',
    //     claveBackend: 'aceptarNuevoIntentoEntrega',
    //   },
    // ];
    // return of(opciones); // Simulando una petición HTTP
  }

  ObtenerTipoDireccion(): Observable<TipoDireccion[]> {
    return this.http.get<any>(`${this.baseUrl}${'ConsultarTipoDireccion'}`);
  }

  ValidarMotivoPrimerIntento(ObjetoMotivo: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${'ConsultarConfiguracionPorMotivo'}`,
      ObjetoMotivo
    );
  }

  GuardarCambioDireccion(ObjetoCambios: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${'GestionarCambioDireccion'}`,
      ObjetoCambios
    );
  }
}
