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

    seleccionar(opcion: number) {
        this.validacionService.setActor(opcion);
        const pasoActual = this.validacionService.getPaso();
        console.log('Paso actual: ', pasoActual);
        this.validacionService.setPaso(pasoActual + 1);
    }
}
