import { inject, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ValidacionService } from '../validacion.service';

@Component({
  selector: 'app-seleccion-actor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './seleccionActor.component.html',
  styleUrl: './seleccionActor.component.scss',
})
export class SeleccionActorComponent {
    @Input() pasos!: { numero: number; ruta: string }[];
    @Input() pasoActual!: number;
    private router = inject(Router);
    private validacionService = inject(ValidacionService);

    seleccionar(opcion: number) {
        this.validacionService.setTipo(opcion);
        this.router.navigate(['/validacion/seleccionMedio']);
    }

}
