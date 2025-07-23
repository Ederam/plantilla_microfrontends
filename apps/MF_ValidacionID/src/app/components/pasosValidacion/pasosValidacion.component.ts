import { CommonModule } from "@angular/common";
import { Component, inject, OnInit } from "@angular/core";
import { ValidacionService } from "../validacion/validacion.service";
import { SeleccionActorComponent } from "../validacion/seleccionActor/seleccionActor.component";
import { SeleccionMedioComponent } from "../validacion/seleccionMedio/seleccionMedio.component";
import { IngresoOtpComponent } from "../validacion/ingresoOtp/ingresoOtp.component";
import { Subscription } from "rxjs";

@Component({
    selector: 'app-pasos-validacion',
    templateUrl: './pasosValidacion.component.html',
    styleUrl: './pasosValidacion.component.scss',
    standalone: true,
    imports: [
        CommonModule, 
        SeleccionActorComponent,
        SeleccionMedioComponent,
        IngresoOtpComponent],
})
export class PasosValidacionComponent implements OnInit{
    pasos = [1, 2, 3];
    pasoActual = 1;
    progressMap = [0, 50, 100];

    private validacionService = inject(ValidacionService);
    private sub!: Subscription;
    bloqueado = false;

    ngOnInit() {
        this.sub = this.validacionService.pasoActualObs().subscribe(paso => {
            this.pasoActual = paso;
        });
        this.checkBloqueado();
    }

    checkBloqueado() {
        this.bloqueado = this.validacionService.esBloqueado();
    }

    cerrarBloqueoModal() {
        this.bloqueado = false;
    }

    get progresoPx(): number {
        return this.progressMap[this.pasoActual - 1] || 0;
    }

    irAPaso(paso: number) {
        if (paso <= this.pasoActual) {
            this.pasoActual = paso;
            this.validacionService.setPaso(paso);
        }
    }

    avanzarPaso() {
        if (this.pasoActual < this.pasos.length) {
            this.pasoActual++;
            this.validacionService.setPaso(this.pasoActual);
        }
    }

 
}