import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})

export class ValidacionService {
  tipoSeleccionado: 1 | 2 | null = null;
  datosContacto: { correo?: string; celular?: string } = {};

  setTipo(tipo: 1 | 2) {
    this.tipoSeleccionado = tipo;
  }

  setDatosContacto(datos: { correo?: string; celular?: string }) {
    this.datosContacto = datos;
  }
}
