import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ValidacionService } from '../validacion.service';

@Component({
  standalone: true,
  selector: 'app-paso2',
  templateUrl: './paso2.component.html',
  styleUrl: './paso2.component.scss',
})
export class Paso2Component implements OnInit {
    private router = inject(Router);
    private validacionService = inject(ValidacionService);
    
    correo: string | undefined;
    celular: string | undefined;


    ngOnInit() {
        const tipo = this.validacionService.tipoSeleccionado;
        if (!tipo) {
        this.router.navigate(['/validacion/paso1']);
        return;
        }

        // Aquí iría tu llamada real al back
        // Simulamos respuesta:
        if (tipo === 1) {
        this.correo = 'os*****@gmail.com';
        this.celular = '3********2';
        } else {
        this.correo = 'dest*****@gmail.com';
        this.celular = '3********4';
        }

        this.validacionService.setDatosContacto({
        correo: this.correo,
        celular: this.celular,
        });
    }


  seleccionar(tipo: 1 | 2) {
    this.validacionService.setTipo(tipo);
    this.router.navigate(['/validacion/paso3']);
  }
}
