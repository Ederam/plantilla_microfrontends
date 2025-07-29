import { inject, Component } from '@angular/core';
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
  private validacionService = inject(ValidacionService);

  seleccionar(actor: number) {
    const estaBloqueado = this.validacionService.debeMostrarModalBloqueo(actor);

    this.validacionService.setActor(actor);

    if (estaBloqueado) {
      this.validacionService.forzarMostrarModalBloqueo();
      return;
    }

    this.validacionService.setPaso(2);
  }
}
