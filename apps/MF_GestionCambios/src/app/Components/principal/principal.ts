import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { FormsModule } from '@angular/forms';
import {
  GestionCambiosService,
  OpcionAccion,
} from '../../Service/Gestion-cambios.service';
import {
  SeleccionConfig,
  TITULOS_MODAL,
} from '../../Modelos/ModelosGestionCambios';

@Component({
  selector: 'app-principal-gestionCambios',
  imports: [CommonModule, FormsModule],
  templateUrl: './principal.html',
  styleUrl: './principal.css',
})
export class Principal {
  actorSeleccionado: number = 0;
  constructor() {}
  private readonly _gestionCambiosService = inject(GestionCambiosService);
  private readonly bus = inject(MessageBusService);
  VerCambioDireccion: boolean = false;
  MostrarTitulo: boolean = false;
  VerEntregaVecino: boolean = false;
  VerContenedor: boolean = false;
  VerRechazo: boolean = false;
  VerNuevoIntentoEntrega: boolean = false;
  opcionSeleccionadaId: string = '0';
  TituloModal: string = '';
  opciones: OpcionAccion[] = [];
  ActorValidacion!: string;

  ngOnInit() {
    this.bus.handle('MF_ValidacionID:validEstGuia', async (payload) => {
      const guia = (payload as any).data.guia;
      console.log('guia: ', guia);
    });

    this.bus.handle('MF_GestionCambios:recibirGuia', async (payload: any) => {
      console.log('Acción recibida:', payload);
      this.ActorValidacion = payload.data.actor;
    });

    this.CargarInformacionGeneral();
  }

  CargarInformacionGeneral() {
    this._gestionCambiosService.obtenerOpciones().subscribe((data) => {
      this.opciones = data;
    });
  }

  SeleccionarOpcion(id: string) {
    const seleccionada = this.opciones.find((o) => o.id === +id);

    if (!seleccionada) {
      this.resetFlags();
      return;
    }

    const configMap: Record<number, Partial<SeleccionConfig>> = {
      1: {
        VerContenedor: true,
        VerCambioDireccion: true,
        VerEntregaVecino: false,
        VerNuevoIntentoEntrega: false,
        VerRechazo: false,
        TituloModal: TITULOS_MODAL.CAMBIO_DIRECCION,
      },
      2: {
        VerContenedor: true,
        VerCambioDireccion: false,
        VerEntregaVecino: true,
        VerNuevoIntentoEntrega: false,
        VerRechazo: false,
        TituloModal: TITULOS_MODAL.ENTREGA_VECINO,
      },
      3: {
        VerContenedor: true,
        VerCambioDireccion: false,
        VerEntregaVecino: false,
        VerNuevoIntentoEntrega: false,
        VerRechazo: true,
        TituloModal: TITULOS_MODAL.RECHAZO_ENVIO,
      },
      4: {
        VerContenedor: true,
        VerCambioDireccion: false,
        VerEntregaVecino: false,
        VerNuevoIntentoEntrega: true,
        VerRechazo: false,
      },
    };

    const config = configMap[seleccionada.id];

    if (config) {
      this.applyConfig(config);
    } else {
      this.resetFlags();
    }
  }

  private resetFlags() {
    this.VerContenedor = false;
    this.VerCambioDireccion = false;
    this.VerEntregaVecino = false;
    this.VerNuevoIntentoEntrega = false;
    this.VerRechazo = false;
    this.MostrarTitulo = false;
    this.TituloModal = '';
  }

  private applyConfig(config: Partial<SeleccionConfig>) {
    this.MostrarTitulo = true;
    this.VerContenedor = config.VerContenedor ?? false;
    this.VerCambioDireccion = config.VerCambioDireccion ?? false;
    this.VerEntregaVecino = config.VerEntregaVecino ?? false;
    this.VerNuevoIntentoEntrega = config.VerNuevoIntentoEntrega ?? false;
    this.VerRechazo = config.VerRechazo ?? false;
    this.TituloModal = config.TituloModal ?? '';
  }
}
