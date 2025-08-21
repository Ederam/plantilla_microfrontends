// Services/entrega-fallida-bus.gateway.ts
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

interface Destino {
  departamento: string;
  ciudad: string;
  destinatario?: string;
  direccion?: string;
  fecha?: string;
}
export interface InfoDestinoSeleccionado {
  guia: string;
  destino: Destino | string;
}

@Injectable({ providedIn: 'root' })
export class EntregaFallidaBusGateway {
  private bus = inject(MessageBusService);
  private _destinoSeleccionado$ = new BehaviorSubject<InfoDestinoSeleccionado | null>(null);
  destinoSeleccionado$ = this._destinoSeleccionado$.asObservable();

  constructor() {
    this.bus.handle('MF_Orquestador_EntregaFallida:ready', async () => ({ ok: true }));

    this.bus.handle('MF_Orquestador_EntregaFallida:destinoGuiaCardGlobal', async (payload: any) => {
      const info = { guia: String(payload.guia), destino: payload.destino } as InfoDestinoSeleccionado;
      this._destinoSeleccionado$.next(info);
      return { ok: true };
    });

    this.bus.handle('MF_Orquestador_EntregaFallida:getLastDestino', async () => {
      const v = this._destinoSeleccionado$.value;
      return v ? { ok: true, data: v } : { ok: false };
    });
  }
}

