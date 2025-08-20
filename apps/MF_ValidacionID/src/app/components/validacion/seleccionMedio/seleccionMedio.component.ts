import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ValidacionService } from '../validacion.service';
import { ConsultarMediosService } from '../../services/consultar-medios.service';
import { GenerarOtpService } from '../../services/generar-otp.service';

type Medio = 1 | 2;

@Component({
  selector: 'app-seleccion-medio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './seleccionMedio.component.html',
  styleUrl: './seleccionMedio.component.scss',
})
export class SeleccionMedioComponent implements OnInit {
  correo = 'Sin correo';
  celular = 'Sin celular';
  loading = true;

  private validacionService = inject(ValidacionService);
  private consultarMediosService = inject(ConsultarMediosService);
  private generarOtpService = inject(GenerarOtpService);
  private http = inject(HttpClient);

  ngOnInit(): void {
    if (!this.tieneDatosBasicos()) {
      this.validacionService.setPaso(1);
      return;
    }

    const { actorSeleccionado, numeroGuia, guid } = this.validacionService;

    console.debug('Actor seleccionado:', actorSeleccionado);
    console.debug('Número de guía:', numeroGuia);
    console.debug('GUID:', guid);

    this.consultarMediosService
      .ConsultarMedios(guid!, numeroGuia!, actorSeleccionado!)
      .subscribe({
        next: (resp: any) => {
          this.correo = this.recortarTexto(resp.resultado.correoEnmascarado || this.correo);
          this.celular = resp.resultado.celularEnmascarado || this.celular;
          this.loading = false;

          this.validacionService.setDatosContacto({
            correo: this.correo,
            celular: this.celular,
         });
        },
        error: (err: any) => {
          this.loading = false;
          console.error('Error al consultar datos de contacto', err);
        },
      });
  }

  private tieneDatosBasicos(): boolean {
    const { actorSeleccionado, numeroGuia, guid } = this.validacionService;
    return !!(actorSeleccionado && numeroGuia && guid);
  }

  recortarTexto(texto: string): string {
    const max = 10;
    if (texto.length <= max) return texto;
    return `${texto[0]}${'*'.repeat(max - 2)}${texto[texto.length - 1]}`;
  }

  seleccionar(medio: Medio): void {
    this.validacionService.setMedio(medio);
    this.generarYEnviarOtp();
    this.validacionService.setPaso(3);
  }

  exponerServicios() {
    return {
      validacionService: this.validacionService,
      consultarMediosService: this.consultarMediosService,
      generarOtpService: this.generarOtpService,
      http: this.http,
    };
  }

  generarYEnviarOtp(): void {
    const { guid, numeroGuia, actorSeleccionado, medioSeleccionado } = this.validacionService;

    if (actorSeleccionado === undefined) throw new Error('Actor no definido');
    if (medioSeleccionado === undefined) throw new Error('Medio no definido');

    if (guid && numeroGuia && actorSeleccionado && medioSeleccionado) {
      this.generarOtpService
        .GenerarOtp(guid, numeroGuia, actorSeleccionado, medioSeleccionado)
        .subscribe({
          next: () => console.debug('OTP generado y enviado'),
          error: (err: any) => console.error('Error generando OTP:', err),
        });
    } else {
      console.error('Faltan datos para generar OTP');
    }
  }
}
