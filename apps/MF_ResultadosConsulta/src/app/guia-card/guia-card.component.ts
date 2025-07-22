import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosResultadoConsulta';
import { inject } from '@angular/core';

@Component({
  selector: 'app-guia-card',
  imports: [CommonModule],
  templateUrl: './guia-card.component.html',
  styleUrls: ['./guia-card.component.scss']
})
export class GuiaCardComponent {
  private bus = inject(MessageBusService); 
  @Input() guia: any;
  @Input() expandida = false;

  async accionGuia(accion: number, numGuia: string, estado: string): Promise<void> {
                      /*NOTA*/
        /*Se debe validar si ya tiene el token activo para esta guia y en caso dado que no llamamos el OTP */

      const confi: { MF_Mostrar: string, accion: string } = {
        MF_Mostrar: "MF_ValidacionID",
        accion: "MF_ValidacionID:validEstGuia"
      };
      const objEnviar: { guia: string, estado: string } = {
        guia: numGuia,
        estado: estado
      };
      await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { config: confi, data: objEnviar }
    );
  }
}
