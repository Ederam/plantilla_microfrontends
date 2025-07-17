import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ValidacionService } from '../validacion.service';

@Component({
  selector: 'app-paso1',
  templateUrl: './paso1.component.html',
  styleUrl: './paso1.component.scss',
})
export class Paso1Component {
  private router = inject(Router);
  private validacionService = inject(ValidacionService);

  seleccionar(tipo: 1 | 2) {
    this.validacionService.setTipo(tipo);
    this.router.navigate(['/validacion/paso2']);
  }
}
