import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { of, throwError, firstValueFrom } from 'rxjs';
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
  private http = inject(HttpClient);
  @Input() guia: any;
  @Input() expandida = false;

  async accionGuia(accionF: number, numGuia: string): Promise<void> {
    const params = new URLSearchParams(window.location.search);
    const guidURL = params.get('emp') || '';

    const objEnviar: { guia: string; guid: string; accion: string } = {
      guia: numGuia,
      guid: guidURL,
      accion:
        accionF == 1
          ? 'Comprobante_Envio'
          : accionF == 2
          ? 'MF_GestionCambios'
          : '',
    };

    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: 'Reclamo-Oficina', data: { guia: numGuia } }
    );
  }
}
