import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ValidacionService {
  numeroGuia = '700012467150';
  guid = 'a18fe89e-6c0f-4e11-a965-467704b514bd';

  private pasoActual$ = new BehaviorSubject<number>(1);
  actorSeleccionado?: number;
  datosContacto!: { correo?: string; celular?: string };

  setTipo(actor: number) {
    this.actorSeleccionado = actor;
  }

  setPaso(paso: number) {
    this.pasoActual$.next(paso);
  }

  getPaso() {
    return this.pasoActual$.value;
  }

  pasoActualObs() {
    return this.pasoActual$.asObservable();
  }

  setDatosContacto(datos: { correo?: string; celular?: string }) {
    this.datosContacto = datos;
  }
}
