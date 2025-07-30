import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface OpcionAccion {
  id: number;
  nombre: string;
}
@Injectable({
  providedIn: 'root'
})


export class GestionCambiosService {
  constructor() {}

  obtenerOpciones(): Observable<OpcionAccion[]> {
    const opciones: OpcionAccion[] = [
      { id: 1, nombre: 'Cambiar dirección' },
      { id: 2, nombre: 'Entrega a un vecino' },
      { id: 3, nombre: 'Rechazar envío' },
      { id: 4, nombre: 'Aceptar nuevo intento de entrega' }
    ];
    return of(opciones); // Simulando una petición HTTP
  }
}