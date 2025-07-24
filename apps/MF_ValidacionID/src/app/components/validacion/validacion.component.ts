import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-validacion',
  standalone: true,
  templateUrl: './validacion.component.html',
  imports: [RouterModule],
  styleUrls: ['./validacion.component.scss']
})
export class ValidacionComponent {
  pasoActual = 1;

  seleccionarRol(rol: string) {
    console.log('Rol seleccionado:',rol);
    this.pasoActual = 2;
  }

  irAPaso(numero: number) {
    this.pasoActual = numero;
  }
}
