import { Component, OnInit, inject} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ValidacionService } from '../validacion.service';
import { ConsultarMediosService } from '../../services/consultar-medios.service';
import { GenerarOtpService } from '../../services/generar-otp.service';


@Component({
  selector: 'app-seleccion-medio',
  templateUrl: './seleccionMedio.component.html',
  styleUrl: './seleccionMedio.component.scss',
})
export class SeleccionMedioComponent implements OnInit {

  correo: string | undefined;
  celular: string | undefined;

  validacionService = inject(ValidacionService);
  consultarMediosService = inject(ConsultarMediosService);
  generarOtpService = inject(GenerarOtpService);
  http = inject(HttpClient);

  ngOnInit() {
    //Inicializa las variables necesarias
    const actor = this.validacionService.actorSeleccionado;
    const numeroGuia = this.validacionService.numeroGuia;
    const guid = this.validacionService.guid;

    //Si aun no se han diligenciado lo devuelve a seleccionar Remitente / Destinatario
    if (!actor || !numeroGuia || !guid) {
      //Faltan datos básicos
      this.validacionService.setPaso(1);
      return;
    }

    //Devuelve el correo y el celular enmascarado, en caso que no llegue se coloca un texto genérico para no dejar vacío el botón
    this.consultarMediosService
      .ConsultarMedios(guid, numeroGuia, actor)
      .subscribe({
        next: (resp: any) => {
          this.correo =
            this.recortarTexto(resp.resultado.correoEnmascarado) ||
            'Sin correo';
          this.celular = resp.resultado.celularEnmascarado || 'Sin celular';

          this.validacionService.setDatosContacto({
            correo: this.correo,
            celular: this.celular,
          });
        },
        error: (err: any) => {
          console.error('Error al consultar datos de contacto', err);
          this.correo = 'Sin correo';
          this.celular = 'Sin celular';
        },
      });
  }

  //Recorta los textos de los botones si esta muy largo
  recortarTexto(textoInicial: string): string {
    const tamañoMaximo = 10;
    const inicio = textoInicial[0];
    const final = textoInicial[textoInicial.length - 1];

    const tamañoMedio = Math.min(tamañoMaximo - 2, textoInicial.length - 2);
    const medio = '*'.repeat(tamañoMedio);

    return `${inicio}${medio}${final}`;
  }

  //Dependiendo de la elección Genera y Envía el OTP al medio seleccionado y establece el paso al ingreso del OTP por parte del usuario
  seleccionar(medio: 1 | 2) {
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

  //Llama a API que genera y envía OTP
  generarYEnviarOtp() {
    const datos = {
      guid: this.validacionService.guid,
      numeroGuia: this.validacionService.numeroGuia,
      actor: this.validacionService.actorSeleccionado,
      medio: this.validacionService.medioSeleccionado,
    };
    if (datos.actor === undefined) {
      throw new Error('Actor no definido');
    }

    if (datos.medio === undefined) {
      throw new Error('Medio no definido');
    }

    if (datos.guid && datos.numeroGuia && datos.actor && datos.medio) {
      this.generarOtpService
        .GenerarOtp(datos.guid, datos.numeroGuia, datos.actor, datos.medio)
        .subscribe({
          next: (resp: any) => {
            console.log('Next called');
          },
          error: (err: any) => {
            console.error('Error generando OTP:', err);
          },
        });
    } else {
      console.error('Faltan datos para generar OTP');
    }
  }
}
