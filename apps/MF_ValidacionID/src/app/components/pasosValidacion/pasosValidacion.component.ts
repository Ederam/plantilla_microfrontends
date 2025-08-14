import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

import { ValidacionService } from '../validacion/validacion.service';
import { SeleccionActorComponent } from '../validacion/seleccionActor/seleccionActor.component';
import { SeleccionMedioComponent } from '../validacion/seleccionMedio/seleccionMedio.component';
import { IngresoOtpComponent } from '../validacion/ingresoOtp/ingresoOtp.component';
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
  private validacionService = inject(ValidacionService);
  private sub!: Subscription;

  pasos = [1, 2, 3];
  pasoActual = 1;

  ngOnInit() {
    this.bus.handle('MF_ValidacionID:validEstGuia', ({ data }: any) => {
      this.validacionService.setNumeroGuia(data.guia, data.guid);
      this.validacionService.accionSiguiente = data.accion;
    });

    this.sub = this.validacionService.pasoActualObs()
      .subscribe(paso => this.pasoActual = paso);
  }

  cerrarBloqueoModal() {
    this.validacionService.cerrarBloqueoModal();
    this.cerrar();
  }

  get progresoPx(): number {
    if (this.pasos.length <= 1) return 0;
    return ((this.pasoActual - 1) / (this.pasos.length - 1)) * 100;
  }

  irAPaso(paso: number) {
    if (paso <= this.pasoActual) {
      this.pasoActual = paso;
      this.validacionService.setPaso(paso);
    }
  }

  avanzarPaso() {
    if (this.pasoActual < this.pasos.length) {
      this.validacionService.setPaso(++this.pasoActual);
    }
  }

  async cerrar() {
    this.pasoActual = 1;
    this.validacionService.setPaso(1);
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '', data: {} }
    );
  }

  get bloqueado(): boolean {
    return this.validacionService.estaBloqueado() &&
           !this.validacionService.modalBloqueoCerrado;
  }

  get tiempoRestanteDesbloqueo(): string {
    const s = this.validacionService.tiempoRestante();
    if (s <= 0) return 'en breve';
    const m = Math.floor(s / 60);
    const rs = s % 60;
    return `en ${m} minuto${m !== 1 ? 's' : ''} y ${rs} segundo${rs !== 1 ? 's' : ''}`;
  }
}
