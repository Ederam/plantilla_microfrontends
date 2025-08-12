import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosResultadoConsulta';

@Component({
  selector: 'app-guia-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './guia-card.component.html',
  styleUrls: ['./guia-card.component.scss'],
})
export class GuiaCardComponent {
  private bus = inject(MessageBusService);

  @Input() guia: any;
  @Input() expandida = false;

  async accionGuia(accionF: number, numGuia: string): Promise<void> {
    const params = new URLSearchParams(window.location.search);
    const guidURL = params.get('emp') || '';

    const objEnviar: { guia: string; guid: string; accion: string } = {
      guia: String(numGuia),
      guid: guidURL,
      accion:
        accionF === 1
          ? 'Comprobante_Envio'
          : accionF === 2
          ? 'MF_GestionCambios'
          : '',
    };

    try {
      if (accionF === 1) {
        // Flujo actual: validación ID antes de ver más
        await this.bus.request<RespuestaDto>(
          'MF_OrquestadorPrincipal:accionadorMF',
          { accion: 'MF_ValidacionID:validEstGuia', data: objEnviar }
        );
        return;
      } else if (accionF === 2) {
        // Mock de datos extra (lo dejé igual)
        this.guia.validada = true;
        this.guia.origen = {
          ...this.guia.origen,
          direccionRemitente:
            'Av. El Dorado #69-76 Torre 1, Bogotá, Cundinamarca',
          nombreRemitente: 'Camilo Andres Romero',
        };
        this.guia.destino = {
          ...this.guia.destino,
          direccionDestinatario:
            'Calle 74 #48-10 Laureles, Medellín, Antioquia',
          nombreDestinatario: 'Katherine Andrea Mosquera',
        };

        await this.bus.request<RespuestaDto>(
          'MF_OrquestadorPrincipal:accionadorMF',
          { accion: objEnviar.accion, data: objEnviar }
        );
      }
    } catch (error) {
      if ((error as Error).message === '401') {
        console.warn('Guía requiere validación OTP');
        await this.bus.request<RespuestaDto>(
          'MF_OrquestadorPrincipal:accionadorMF',
          { accion: 'MF_ValidacionID:validEstGuia', data: objEnviar }
        );
      } else {
        console.error('[GuiaCard] Error inesperado:', error);
      }
    }
  }
}
