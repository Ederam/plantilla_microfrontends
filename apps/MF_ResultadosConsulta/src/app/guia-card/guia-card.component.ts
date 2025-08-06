import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosResultadoConsulta';
import { inject } from '@angular/core';

@Component({
  selector: 'app-guia-card',
  imports: [CommonModule],
  templateUrl: './guia-card.component.html',
  styleUrls: ['./guia-card.component.scss'],
})
export class GuiaCardComponent {
  private bus = inject(MessageBusService);
  @Input() guia: any;
  @Input() expandida = false;

  async accionGuia(accionF: number, numGuia: string): Promise<void> {
    /*NOTA*/
    /*Se debe validar si ya tiene el token activo para esta guia y en caso dado que no llamamos el OTP */
    console.log('entro a ver mas o modificar');
    
    const params = new URLSearchParams(window.location.search);
    const guidURL = params.get('emp') || '';
    
    const objEnviar: { guia: string; guid: string; accion: string } = {
      guia: numGuia,
      guid: guidURL,
      accion: accionF == 1 ? 'Comprobante_Envio' : accionF == 2 ? 'MF_GestionCambios' : '',
    };

    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: 'MF_ValidacionID:validEstGuia', data: objEnviar }
    );
  }
}
