import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ValidacionService {
  numeroGuia = '3000000008172';
  guid = '5931623e-dfc0-4915-b6af-a97dd43eeaa8';

  private pasoActual$ = new BehaviorSubject<number>(1);
  actorSeleccionado?: number;
  medioSeleccionado?: number;
  datosContacto!: { correo?: string; celular?: string };

  bloqueado = false;
  desbloqueoEn: Date | null = null;

  setActor(actor: number) {
    this.actorSeleccionado = actor;
  }
  
  setMedio(medio: number) {
    this.medioSeleccionado = medio;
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

  bloquear() {
    this.bloqueado = true;
    this.desbloqueoEn = new Date(Date.now() + 10 * 60 * 1000);
  }

  desbloquearSiCorresponde() {
    if (this.desbloqueoEn && new Date() >= this.desbloqueoEn) {
      this.bloqueado = false;
      this.desbloqueoEn = null;
    }
  }

  esBloqueado() {
    this.desbloquearSiCorresponde();
    return this.bloqueado;
  }
}
