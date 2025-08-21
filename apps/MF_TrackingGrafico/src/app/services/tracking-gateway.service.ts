// tracking-bus.gateway.ts
import { Injectable, inject } from '@angular/core';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from './tracking.service';
import { firstValueFrom } from 'rxjs';
import { TrackingResponse } from '../interfaces/tracking.interfaces';

// === Canales centralizados (opcional pero recomendado) ===
export const TrackingChannels = {
  READY: 'MF_TrackingGrafico:ready',
  GET_ESTADO_GUIA: 'MF_TrackingGrafico:getEstadoGuia',
  GUIA_CONSULTAR: 'MF_TrackingGrafico:guiaConsultar',
} as const;

interface GetEstadoPayload {
  numeroGuia: string;
}
interface GetEstadoResult {
  ok: boolean;
  data?: TrackingResponse;
  mensaje?: string;
}

interface GuiaConsultarPayload {
  guia: string;
  esPreenvio?: boolean;
  fechaPreenvio?: string;
  destino?: string; // si luego usas un objeto destino, tipa aquí
}
interface ResultadoOk {
  ok: true;
  mensaje?: string;
}
interface ResultadoErr {
  ok: false;
  mensaje: string;
}
type Resultado = ResultadoOk | ResultadoErr;

@Injectable({ providedIn: 'root' })
/*export class TrackingGatewayService {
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
}*/
export class TrackingGatewayService {
  private bus = inject(MessageBusService);
  private tracking = inject(TrackingService);

  constructor() {
    this.registerHandlers();
  }

  private registerHandlers() {
    // ========== READY ==========
    this.bus.handle(TrackingChannels.READY, async () => {
      console.log('[TrackingGateway] READY');
      return { ok: true as const };
    });

    // ========== GET ESTADO GUIA ==========
    this.bus.handle(
      TrackingChannels.GET_ESTADO_GUIA,
      async (payload: any): Promise<GetEstadoResult> => {
        const p = payload as GetEstadoPayload;
        const numero = p?.numeroGuia;

        console.log('[TrackingGateway] getEstadoGuia: payload:', payload);

        if (!numero) return { ok: false, mensaje: 'numeroGuia requerido' };

        try {
          const resp = await firstValueFrom(this.tracking.obtenerTracking(numero));
          // resp debe cumplir tu TrackingResponse
          console.log('[TrackingGateway] getEstadoGuia: respuesta OK');
          return { ok: true, data: resp };
        } catch (e: any) {
          console.error('[TrackingGateway] getEstadoGuia: error', e);
          return { ok: false, mensaje: e?.message ?? 'Error obteniendo tracking' };
        }
      }
    );

    // ========== GUIA CONSULTAR ==========
    // Este handler recibe la selección desde ListaGuias. Úsalo para:
    // - Guardar contexto actual (si tienes un store)
    // - Hacer side-effects/precargas si te conviene
    this.bus.handle(
      TrackingChannels.GUIA_CONSULTAR,
      async (payload: any): Promise<Resultado> => {
        const p = payload as GuiaConsultarPayload;
        console.log('[TrackingGateway] guiaConsultar: payload:', p);

        if (!p?.guia) {
          return { ok: false, mensaje: 'guia requerida' };
        }

        // Si quieres precargar algo:
        // try {
        //   if (!p.esPreenvio) {
        //     await firstValueFrom(this.tracking.obtenerTracking(p.guia));
        //   }
        // } catch (e) {
        //   console.warn('[TrackingGateway] guiaConsultar: precarga fallida', e);
        // }

        return { ok: true, mensaje: 'recibido' };
      }
    );
  }
}
