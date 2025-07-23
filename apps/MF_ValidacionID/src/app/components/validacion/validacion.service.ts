import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ValidacionService {
  numeroGuia = '700012467150';
  guid = 'b70d8e6b-fdda-4bf4-a267-8b4d9fd7d33d';

  private pasoActual$ = new BehaviorSubject<number>(1);
  actorSeleccionado?: number;
  datosContacto!: { correo?: string; celular?: string };

  bloqueado = false;
  desbloqueoEn: Date | null = null;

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
