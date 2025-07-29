import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { GenerarOtpService } from '../services/generar-otp';

@Injectable({
  providedIn: 'root',
})
export class ValidacionService {

  private generarOtpService = inject(GenerarOtpService);

  numeroGuia = '';
  guid  = '';

  private pasoActual$ = new BehaviorSubject<number>(1);
  actorSeleccionado?: number;
  medioSeleccionado?: number;
  datosContacto!: { correo?: string; celular?: string };

  bloqueado = false;
  desbloqueoEn: Date | null = null;
  accionSiguiente = '';
  
  setNumeroGuia(numero: string, guid: string) {
    this.numeroGuia = numero;
    this.guid = guid;
  }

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

  cerrarBloqueoModal() {
    this.bloqueado = false;
    this.desbloqueoEn = null;
  }

  generarYEnviarOtp() {
    const datos = {
      guid: this.guid,
      numeroGuia: this.numeroGuia,
      actor: this.actorSeleccionado,
      medio: this.medioSeleccionado,
    }
    if (datos.actor === undefined){
      throw new Error('Actor no definido');
    }

    if (datos.medio === undefined){
      throw new Error('Medio no definido');
    }

    if (datos.guid && datos.numeroGuia && datos.actor && datos.medio) {

      this.generarOtpService.GenerarOtp(datos.guid, datos.numeroGuia, datos.actor, datos.medio).subscribe({
        next: () => {
          console.log('Next called');
        },
        error: (err) => {
          console.error('Error generando OTP:', err);
        },
      });
    } else {
      console.error("Faltan datos para generar OTP");
    }
  }

}
