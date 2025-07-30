import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ValidacionService } from '../validacion/validacion.service';
import { SeleccionActorComponent } from '../validacion/seleccionActor/seleccionActor.component';
import { SeleccionMedioComponent } from '../validacion/seleccionMedio/seleccionMedio.component';
import { IngresoOtpComponent } from '../validacion/ingresoOtp/ingresoOtp.component';
import { Subscription } from 'rxjs';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../../modelos/modelosValidacionID';

@Component({
  selector: 'app-pasos-validacion',
  templateUrl: './pasosValidacion.component.html',
  styleUrl: './pasosValidacion.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    SeleccionActorComponent,
    SeleccionMedioComponent,
    IngresoOtpComponent,
  ],
})
export class PasosValidacionComponent implements OnInit {
  private bus = inject(MessageBusService);
  pasos = [1, 2, 3];
  pasoActual = 1;
  progressMap = [0, 50, 100];
  intervaloTiempo: any;

  private validacionService = inject(ValidacionService);
  private sub!: Subscription;

  ngOnInit() {
    this.bus.handle('MF_ValidacionID:validEstGuia', async (payload) => {
      this.validacionService.setNumeroGuia(
        (payload as any).data.guia,
        (payload as any).data.guid
      );
      this.validacionService.accionSiguiente = (payload as any).data.accion;
    });

    this.sub = this.validacionService.pasoActualObs().subscribe((paso) => {
      this.pasoActual = paso;
    });
  }

  cerrarBloqueoModal() {
    this.validacionService.cerrarBloqueoModal();
    this.cerrar();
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

  async cerrar() {
    this.pasoActual = 1;
    this.validacionService.setPaso(this.pasoActual);
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '' /*Se deja en blanco para cerrarlo*/, data: {} }
    );
  }

  get bloqueado(): boolean {
    return this.validacionService.estaBloqueado() && !this.validacionService.modalBloqueoCerrado;
  }

  get tiempoRestanteDesbloqueo(): string {
    const segundos = this.validacionService.tiempoRestante();
    if (segundos <= 0) return 'en breve';

    const minutos = Math.floor(segundos / 60);
    const restanteSegundos = segundos % 60;

    return `en ${minutos} minuto${minutos !== 1 ? 's' : ''} y ${restanteSegundos} segundo${restanteSegundos !== 1 ? 's' : ''}`;
  }
}
