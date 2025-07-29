import { Component, OnInit, inject } from '@angular/core';
import { ValidacionService } from '../validacion.service';
import { ConsultarMediosService } from '../../services/consultar-medios';
import { HttpClient } from '@angular/common/http';
import { GenerarOtpService } from '../../services/generar-otp';

@Component({
  selector: 'app-seleccion-medio',
  templateUrl: './seleccionMedio.component.html',
  styleUrl: './seleccionMedio.component.scss',
})
export class SeleccionMedioComponent implements OnInit {
    private validacionService = inject(ValidacionService);
    private http = inject(HttpClient);
    private consultarMediosService = inject(ConsultarMediosService);
    private generarOtpService = inject(GenerarOtpService);
    
    correo: string | undefined;
    celular: string | undefined;

    ngOnInit() {
      const actor = this.validacionService.actorSeleccionado;
      const numeroGuia = this.validacionService.numeroGuia;
      const guid = this.validacionService.guid;

      if (!actor || !numeroGuia || !guid) {
        //Faltan datos básicos
        this.validacionService.setPaso(1);
        return;
      }

      this.consultarMediosService.ConsultarMedios(guid, numeroGuia, actor).subscribe({
        next: (resp: any) => {
          this.correo = this.recortarTexto(resp.resultado.correoEnmascarado) || 'Sin correo';
          this.celular = resp.resultado.celularEnmascarado || 'Sin celular';

          this.validacionService.setDatosContacto({
            correo: this.correo,
            celular: this.celular
          });
        },
        error: (err) => {
          console.error('Error al consultar datos de contacto', err)
          this.correo = 'Sin correo';
          this.celular = 'Sin celular';
        }
      });
    }


  recortarTexto(textoInicial:string): string {
  const tamañoMaximo = 10;
  const inicio = textoInicial[0];
  const final = textoInicial[textoInicial.length -1]  

  const tamañoMedio = Math.min(tamañoMaximo - 2, textoInicial.length - 2);
  const medio = '*'.repeat(tamañoMedio);

  return `${inicio}${medio}${final}`;
}


  seleccionar(medio: 1 | 2) {
    this.validacionService.setMedio(medio);
    this.generarYEnviarOtp();
    this.validacionService.setPaso(3);
  }

  generarYEnviarOtp() {
    const datos = {
      guid: this.validacionService.guid,
      numeroGuia: this.validacionService.numeroGuia,
      actor: this.validacionService.actorSeleccionado,
      medio: this.validacionService.medioSeleccionado,
    }
    if (datos.actor === undefined){
      throw new Error('Actor no definido');
    }

    if (datos.medio === undefined){
      throw new Error('Medio no definido');
    }

    if (datos.guid && datos.numeroGuia && datos.actor && datos.medio) {

      this.generarOtpService.GenerarOtp(datos.guid, datos.numeroGuia, datos.actor, datos.medio).subscribe({
        next: (resp) => {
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
