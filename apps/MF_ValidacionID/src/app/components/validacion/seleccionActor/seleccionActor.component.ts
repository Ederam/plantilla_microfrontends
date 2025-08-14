import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValidacionService } from '../validacion.service';

@Component({
  selector: 'app-seleccion-actor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './seleccionActor.component.html',
  styleUrl: './seleccionActor.component.scss',
})
export class SeleccionActorComponent {
  constructor(private validacionService: ValidacionService) {}

  /**
   * Establece el actor y avanza al siguiente paso.
   * Si el actor está bloqueado, muestra la modal de bloqueo y no avanza.
   * @param actor - Tipo de actor (ej. 1 = remitente, 2 = destinatario)
   */
  seleccionar(actor: number): void {
    const estaBloqueado = this.validacionService.debeMostrarModalBloqueo(actor);

    this.validacionService.setActor(actor);

    if (estaBloqueado) {
      this.validacionService.forzarMostrarModalBloqueo();
      return;
    }

    this.validacionService.setPaso(2);
  }
}
