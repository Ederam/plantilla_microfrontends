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
    const opciones: OpcionAccion[] = [
      { id: 1, nombre: 'Cambiar dirección' },
      { id: 2, nombre: 'Entrega a un vecino' },
      { id: 3, nombre: 'Rechazar envío' },
      { id: 4, nombre: 'Aceptar nuevo intento de entrega' },
    ];
    return of(opciones); // Simulando una petición HTTP
  }

  ObtenerTipoDireccion(): Observable<TipoDireccion[]> {
    return this.http.get<any>(`${this.baseUrl}${'ConsultarTipoDireccion'}`);
  }
}
