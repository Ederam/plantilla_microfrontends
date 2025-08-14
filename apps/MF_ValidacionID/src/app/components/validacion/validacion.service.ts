import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { GenerarOtpService } from '../services/generar-otp.service';
import * as CryptoJS from 'crypto-js';
import { ConfigService } from '../services/app.config.service';
import { environment } from 'apps/MF_ValidacionID/src/environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class ValidacionService {
  private generarOtpService = inject(GenerarOtpService);
  private configService = inject(ConfigService);

  numeroGuia = '';
  guid = '';

  private pasoActual$ = new BehaviorSubject<number>(1);
  actorSeleccionado?: number;
  medioSeleccionado?: number;
  datosContacto!: { correo?: string; celular?: string };
  modalBloqueoCerrado = false;
  accionSiguiente = '';

  private obtenerSecreto(): string {
    return environment.UrlMicroServicioValidacion;
  }

  private getStorage() : Storage | null {
    try {
      return localStorage;
    } catch (e) {
      console.error('Error accediendo a localStorage:', e);
      return null;
    }
  }

  //Establece los datos iniciales para el componente de validación
  setNumeroGuia(numero: string, guid: string) {
    this.numeroGuia = numero;
    this.guid = guid;
  }

  //Establece el actor seleccionado (Remitente / Destinatario)
  setActor(actor: number) {
    this.actorSeleccionado = actor;
  }

  //Establece el medio seleccionado (Correo / Celular)
  setMedio(medio: number) {
    this.medioSeleccionado = medio;
  }

  //Cierra la modal de bloqueo
  cerrarBloqueoModal() {
    this.modalBloqueoCerrado = true;
  }

  //Establece paso actual
  setPaso(paso: number) {
    this.pasoActual$.next(paso);
  }

  //Valida si debe mostrar aun el bloqueo por cantidad de intentos con el actor seleccionado
  //Se guarda la llave bloqueo_guia_guid_actor en el localStorage con hash
  debeMostrarModalBloqueo(actor: number): boolean {
    // Use secret from environment configuration, not hard-coded
    const secreto = this.obtenerSecreto();
    const key = `bloqueo_${this.numeroGuia}_${this.guid}_${actor}`;
    const stored = this.getStorage()?.getItem(key);
    if (!stored) return false;

    try {
      const { encriptado, firma } = JSON.parse(stored);
      const firmaEsperada = CryptoJS.SHA256(encriptado + secreto).toString();
      if (firma !== firmaEsperada) return false;

      const bytes = CryptoJS.AES.decrypt(encriptado, secreto);
      const desbloqueoEnStr = bytes.toString(CryptoJS.enc.Utf8);
      return Date.now() < Number(desbloqueoEnStr);
    } catch {
      return false;
    }
  }

  //Valida en que paso se encuentra
  getPaso() {
    return this.pasoActual$.value;
  }

  pasoActualObs() {
    return this.pasoActual$.asObservable();
  }

  //Establece correo, celular
  setDatosContacto(datos: { correo?: string; celular?: string }) {
    this.datosContacto = datos;
  }

  //Crea en el localstorage la llave bloqueo_guia_guid_actor con hash del tiempo de desbloqueo
  bloquearIntento(): void {
    const secreto = this.obtenerSecreto();
    const key = `bloqueo_${this.numeroGuia}_${this.guid}_${this.actorSeleccionado}`;
    const desbloqueoEn = (Date.now() + 10 * 60 * 1000).toString();

    const encriptado = CryptoJS.AES.encrypt(desbloqueoEn, secreto).toString();
    const firma = CryptoJS.SHA256(encriptado + secreto).toString();

    this.getStorage()?.setItem(key, JSON.stringify({ encriptado, firma }));
  }

  //Valida si aun esta bloqueado
  estaBloqueado(): boolean {
    const secreto = this.obtenerSecreto();
    const key = `bloqueo_${this.numeroGuia}_${this.guid}_${this.actorSeleccionado}`;
    const desbloqueoStr = this.getStorage()?.getItem(key);
    if (!desbloqueoStr) return false;

    try {
      const { encriptado, firma } = JSON.parse(desbloqueoStr);
      const firmaEsperada = CryptoJS.SHA256(encriptado + secreto).toString();
      if (firma !== firmaEsperada) return false;

      const bytes = CryptoJS.AES.decrypt(encriptado, secreto);
      const desbloqueoEnStr = bytes.toString(CryptoJS.enc.Utf8);
      const desbloqueoEn = Number(desbloqueoEnStr);

      if (Date.now() >= desbloqueoEn) {
        this.getStorage()?.removeItem(key);
        return false;
      }

      return true;
    } catch {
      return false;
    }
  }

  //Genera y envia el OTP
  generarYEnviarOtp() {
    const datos = {
      guid: this.guid,
      numeroGuia: this.numeroGuia,
      actor: this.actorSeleccionado,
      medio: this.medioSeleccionado,
    };
    if (datos.actor === undefined) {
      throw new Error('Actor no definido');
    }

    if (datos.medio === undefined) {
      throw new Error('Medio no definido');
    }

    this.generarOtpService
      .GenerarOtp(datos.guid, datos.numeroGuia, datos.actor, datos.medio)
      .subscribe({
        next: () => console.log('Next called'),
        error: (err) => console.error('Error generando OTP:', err),
      });
  }

  //Valida el tiempo restante para desbloquear el intento
  tiempoRestante(): number {
    const secreto = this.obtenerSecreto();
    const key = `bloqueo_${this.numeroGuia}_${this.guid}_${this.actorSeleccionado}`;
    const item = this.getStorage()?.getItem(key);
    if (!item) return 0;

    try {
      const { encriptado, firma } = JSON.parse(item);
      const firmaEsperada = CryptoJS.SHA256(encriptado + secreto).toString();
      if (firma !== firmaEsperada) return 0;

      const bytes = CryptoJS.AES.decrypt(encriptado, secreto);
      const desbloqueoEnStr = bytes.toString(CryptoJS.enc.Utf8);

      const msRestantes = Number(desbloqueoEnStr) - Date.now();
      return Math.max(Math.ceil(msRestantes / 1000), 0); // en segundos
    } catch {
      return 0;
    }
  }

  //Muestra modal de bloqueo
  forzarMostrarModalBloqueo() {
    this.modalBloqueoCerrado = false;
  }
}
