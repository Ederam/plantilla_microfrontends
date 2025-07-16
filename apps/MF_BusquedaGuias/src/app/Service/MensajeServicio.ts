import { Injectable, signal } from '@angular/core';
import { TipoMensaje, UiMensaje } from '../Modelos/ModelosGuia';


@Injectable({ providedIn: 'root' })
export class MensajeServicio {
  /** Signal reactiva para tu mensaje actual */
  readonly message = signal<UiMensaje>({
    text: 'Puedes consultar hasta 5 guías separadas por comas',
    type: TipoMensaje.Info,
  });

  set(type: TipoMensaje, text: string): void {
    this.message.set({ type, text });
  }

  reset(): void {
    this.set(
      TipoMensaje.Info,
      'Puedes consultar hasta 5 guías separadas por comas',
    );
  }
}
