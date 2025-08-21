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

  // 👇 Repite el último valor para nuevos suscriptores
  private _destinoSeleccionado$ = new BehaviorSubject<InfoDestinoSeleccionado | null>(null);
  destinoSeleccionado$ = this._destinoSeleccionado$.asObservable();

  constructor() {
    // Responder siempre al ping de "ready" aunque el componente aún no exista
    this.bus.handle('MF_Orquestador_EntregaFallida:ready', async () => ({ ok: true }));

    // Recibir el destino desde la Lista y difundirlo + responder a request()
    this.bus.handle('MF_Orquestador_EntregaFallida:destinoGuiaCardGlobal', async (payload: any) => {
      const info: InfoDestinoSeleccionado = { guia: String(payload.guia), destino: payload.destino };
      this._destinoSeleccionado$.next(info);
      return { ok: true };
    });
  }

  clear() { this._destinoSeleccionado$.next(null); }
}
