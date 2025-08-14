import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosResultadoConsulta';
import { ConsultarGuiasDetalleService } from '../services/consultar-guias-detalle-service';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

interface ObjEnviar {
  guia: string;
  guid: string;
  accion: string;
  actor: string;
}

@Component({
  selector: 'app-guia-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './guia-card.component.html',
  styleUrls: ['./guia-card.component.scss'],
})
export class GuiaCardComponent implements OnInit {
  private bus = inject(MessageBusService);
  private consultarGuiasDetalleService = inject(ConsultarGuiasDetalleService);

  @Input() guia: any = { origen: {}, destino: {} };
  @Input() expandida = false;

  ngOnInit(): void {
    const self = this;
    this.bus.handle(
      'MF_OrquestadorPrincipal:mostrarDatosPosValidacion',
      async (payload) => {
        const objEnviar = {
          guia: (payload as any).data.guia,
          guid: (payload as any).data.guid,
          accion: (payload as any).data.accion,
          actor: (payload as any).data.actor,
        };
        console.log('this.guia dentro de handler:', self.guia);

        await this.consultarDetalleGuia(objEnviar);

        return objEnviar;
      }
    );
  }

  async accionGuia(accionF: number, numGuia: string): Promise<void> {
    const guidURL =
      new URLSearchParams(window.location.search).get('emp') || '';

    const objEnviar: ObjEnviar = {
      guia: numGuia,
      guid: guidURL,
      actor: 'Remitente',
      accion:
        accionF === 1
          ? 'Comprobante_Envio'
          : accionF === 2
          ? 'MF_GestionCambios'
          : '',
    };

    if (accionF === 2) {
      await this.consultarDetalleGuia(objEnviar);
    } else if (accionF === 1) {
      await this.validarOtp(objEnviar);
    }
  }

  private async consultarDetalleGuia(objEnviar: ObjEnviar) {
    try {
      // 🔧 MOCK: Simulación de datos
      const detalle = await firstValueFrom(
        this.consultarGuiasDetalleService.getGuiasDetalle(
          objEnviar.guid,
          objEnviar.guia
        )
      );

      console.log('Detalle de la guía:', detalle);

      if (detalle?.resultado?.guia) {
        this.guia = {
          ...this.guia,
          validada: true,
          origen: {
            ...(this.guia.origen || {}),
            direccionRemitente: detalle.resultado.guia.direccionRemitente,
            nombreRemitente: detalle.resultado.guia.nombreRemitente,
          },
          destino: {
            ...(this.guia.destino || {}),
            direccionDestinatario:
              detalle?.resultado.guia.direccionDestinatario,
            nombreDestinatario: detalle?.resultado.guia.nombreDestinatario,
          },
        };
      }

      await this.llamadoAccionadorMF(objEnviar);
    } catch (error) {
      console.error('Error al consultar detalle de la guía:', error);

      const httpError = error as HttpErrorResponse;
      if (httpError.status === 401) {
        await this.validarOtp(objEnviar);
      } else {
        console.error('[GuiaCard] Error inesperado:', error);
      }
    }
  }

  private async validarOtp(
    objEnviar: Pick<ObjEnviar, 'guia' | 'guid' | 'accion'>
  ) {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      {
        accion: 'MF_ValidacionID:validEstGuia',
        data: objEnviar,
      }
    );
  }

  private async llamadoAccionadorMF(objEnviar: ObjEnviar) {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      {
        accion: `${objEnviar.accion}:recibirGuia`,
        data: objEnviar,
        actor: objEnviar.actor,
      }
    );
  }
}
