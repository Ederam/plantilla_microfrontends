// entrega-fallida-bus.gateway.ts
import { Injectable, inject } from '@angular/core';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { BehaviorSubject } from 'rxjs';

export interface DestinoPayload {
  guia: string;
  destino: string; // si luego quieres objeto, tipa aquí
}

@Injectable({ providedIn: 'root' })
export class EntregaFallidaBusGateway {
  private bus = inject(MessageBusService);

  // estado compartido para componentes
  private destinoSel$ = new BehaviorSubject<DestinoPayload | null>(null);
  readonly destinoSeleccionado$ = this.destinoSel$.asObservable();

  constructor() {
    // Registrar handlers una sola vez (lifetime del MF)
    this.bus.handle('MF_Orquestador_EntregaFallida:destinoGuiaCardGlobal', async (payload: any) => {
      console.log('[handle] destinoGuiaCardGlobal payload:', payload);
      const data: DestinoPayload = {
        guia: payload.guia ?? payload.data?.guia ?? '',
        destino: payload.destino ?? payload.data?.destino ?? '',
      };
      this.destinoSel$.next(data);
      return { ok: true }; // importante: responder algo
    });

    // opcional: “estoy listo”
    this.bus.handle('MF_Orquestador_EntregaFallida:ready', async () => ({ ok: true }));
  }
}
