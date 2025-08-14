import { Injectable, inject } from '@angular/core';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from './tracking.service';
import { firstValueFrom } from 'rxjs';
import { TrackingResponse } from '../interfaces/tracking.interfaces';

interface GetEstadoPayload {
  numeroGuia: string;
}
interface GetEstadoResult {
  ok: boolean;
  data?: TrackingResponse;
  mensaje?: string;
}

@Injectable({ providedIn: 'root' })
export class TrackingGatewayService {
  private bus = inject(MessageBusService);
  private tracking = inject(TrackingService);

  constructor() {
    this.registerHandlers();
  }

  private registerHandlers() {
    this.bus.handle(
      'MF_TrackingGrafico:getEstadoGuia',
      async (payload: any): Promise<GetEstadoResult> => {
        const p = payload as GetEstadoPayload; 
        const numero = p.numeroGuia;

        if (!numero) return { ok: false, mensaje: 'numeroGuia requerido' };

        try {
          const resp = await firstValueFrom(
            this.tracking.obtenerTracking(numero)
          );
          return { ok: true, data: resp };
        } catch (e: any) {
          return {
            ok: false,
            mensaje: e.message ?? 'Error obteniendo tracking',
          };
        }
      }
    );
  }
}
