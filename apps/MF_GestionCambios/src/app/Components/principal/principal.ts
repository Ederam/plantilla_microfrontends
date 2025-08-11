import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { GestionCambiosService } from '../../Service/Gestion-cambios.service';
import {
  CambioDireccionPayload,
  OpcionAccion,
  RespuestaDto,
  SeleccionConfig,
  TipoDireccion,
  TipoDireccionConfig,
  TITULOS_MODAL,
} from '../../Modelos/ModelosGestionCambios';

import Swal from 'sweetalert2';
@Component({
  selector: 'app-principal-gestionCambios',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './principal.html',
  styleUrl: './principal.css',
})
export class Principal {
  private readonly _gestionCambiosService = inject(GestionCambiosService);
  private readonly bus = inject(MessageBusService);
  private formBuilder = inject(FormBuilder);
  form!: FormGroup;
  actorSeleccionado: number = 0;
  mensajeCamposObligatorios: boolean = false;
  tiposDireccion: TipoDireccion[] = [];
  mostrarInputNumero: boolean = true;
  private ocultarInputPara: number[] = [5, 8, 12, 14, 16, 21, 22];
  EstadoRecibidoTracking!: string;
  guiaGlobal: any;
  ObjetoMotivo!: { idMotivo: number };
  guidGlobal: any;
  constructor() {}
  VerCambioDireccion: boolean = false;
  MostrarTitulo: boolean = false;
  VerEntregaVecino: boolean = false;
  VerContenedor: boolean = false;
  VerRechazo: boolean = false;
  VerNuevoIntentoEntrega: boolean = false;
  opcionSeleccionadaId!: string;
  tipoSeleccionadoId!: string;
  TituloModal: string = '';
  opciones: OpcionAccion[] = [];
  opcionesFiltradas!: any;
  ActorValidacion!: string;
  textolabel: string = 'Dirección';
  payload!: CambioDireccionPayload;

  async ngOnInit() {
    this.form = this.formBuilder.group({
      accion: ['0', Validators.required],
      cambioDireccion: this.formBuilder.group({
        tipoDireccion: ['0', Validators.required],
        direccion: ['', Validators.required],
        numero: ['', Validators.required],
        complemento: [''],
        barrio: [''],
        orientacion: ['norte'], // radio button
      }),

      entregaVecino: this.formBuilder.group({
        nombre: ['', Validators.required],
        ubicacion: ['', Validators.required],
      }),

      rechazo: this.formBuilder.group({
        motivo: ['0', Validators.required],
        observaciones: [''],
      }),

      aceptarTerminos: [true, Validators.requiredTrue],
    });

    this.bus.handle('MF_ValidacionID:validEstGuia', async (payload) => {
      const guia = (payload as any).data.guia;
    });

    this.bus.handle('MF_GestionCambios:recibirGuia', async (payload: any) => {
      this.ActorValidacion = payload.data.actor;
      this.guiaGlobal = payload.data.guia;
      this.guidGlobal = payload.data.guid;
      console.log(payload);
    });
    this.CargarInformacionGeneral();
  }

  CargarInformacionGeneral(): void {
    this.refrescarEstado();
    this._gestionCambiosService.obtenerOpciones().subscribe({
      next: (data: any) => {
        this.opciones = data.resultado.tiposDevolucion;
        this.CargarTiposDireccion();
      },
      error: (err) => {
        console.error('Error al obtener opciones:', err);
      },
    });
  }

  async refrescarEstado() {
    this.EstadoRecibidoTracking =
      (await this.bus.request<string>('TrackingTimeLine:EmitirEstadoGuia', {
        data: {},
      })) ?? '';
  }

  CargarTiposDireccion(): void {
    this._gestionCambiosService.ObtenerTipoDireccion().subscribe({
      next: (data: any) => {
        this.tiposDireccion = data.resultado.tiposDireccion;
        if (this.EstadoRecibidoTracking === 'Primer-Intento') {
          this.ValidarEstadoPirmerIntento();
        } else {
          this.opcionesFiltradas = this.opciones.filter(
            (o) => o.habilitacion === true
          );
        }
      },
      error: (err) => {
        console.error('Error al obtener tipos de dirección:', err);
      },
    });
  }

  ValidarEstadoPirmerIntento() {
    this.bus
      .request<string>('MF_EntregaFallida:obtenerMotivoPrimerIntento', {
        idGuia: this.guiaGlobal,
      })
      .then((motivo) => {
        this.ObjetoMotivo = {
          idMotivo: +motivo,
        };
        this.consultarConfigMotivo();
      });
  }

  consultarConfigMotivo() {
    this._gestionCambiosService
      .ValidarMotivoPrimerIntento(this.ObjetoMotivo)
      .subscribe((respuesta) => {
        const config = respuesta.resultado.configuraciones[0]; // Tomamos el primer objeto
        // respuesta tiene las banderas activas/inactivas
        this.opcionesFiltradas = this.opciones
          .filter((op) => config[op.claveHabilitacion] === 1)
          .map(({ claveHabilitacion, ...resto }) => resto); // eliminamos claveBackend al retornar
      });
  }

  SeleccionarOpcion(id: string) {
    const seleccionada = this.opciones.find((o) => o.idTipo === +id);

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

    const config = configMap[seleccionada.idTipo];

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

  async cerrar() {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '' /*Se deja en blanco para cerrarlo*/, data: {} }
    );
  }

  ConfirmarCambios() {
    if (this.isBotonGuardarDeshabilitado()) {
      // Detecta la acción actual y marca los campos correspondientes
      const accion = this.form.get('accion')?.value;

      switch (accion) {
        case '1': // Cambio de dirección
          this.form.get('cambioDireccion')?.markAllAsTouched();
          break;
        case '2': // Entrega a vecino
          this.form.get('entregaVecino')?.markAllAsTouched();
          break;
        case '3': // Rechazo
          this.form.get('rechazo')?.markAllAsTouched();
          break;
        case '4': // Nuevo intento de entrega
          // No hay subform pero marcamos términos
          break;
      }

      // Marcar términos como tocado si existe
      this.form.get('aceptarTerminos')?.markAsTouched();

      this.mensajeCamposObligatorios = true;
      return; // No continúa con el guardado
    }

    this.ventanaConfirmacion();

    // // Si pasa validación
    this.mensajeCamposObligatorios = false;

    const cambioDireccionForm = this.form.get('cambioDireccion')?.value;
    const tipoDir = this.tiposDireccion.find(
      (t) => t.idTipoDireccion === Number(cambioDireccionForm.tipoDireccion)
    );
    const abreviatura = tipoDir ? tipoDir.abreviaturaDireccion : '';
    this.payload = {
      guid: this.guidGlobal ?? '',
      numeroGuia: this.guiaGlobal ?? '',
      tratamientoDatos: this.form.get('aceptarTerminos')?.value ?? false,
      direccionNueva:
        `${abreviatura} ${cambioDireccionForm.direccion} ${cambioDireccionForm.numero} ${cambioDireccionForm.orientacion}`.trim(),
      complemento: cambioDireccionForm.complemento,
    };

    // Lógica real de guardado
    console.log('Formulario válido, enviando datos:', this.payload);
  }

  GuardarCambios() {
    this._gestionCambiosService
      .GuardarCambioDireccion(this.payload)
      .subscribe((response) => {
        console.log(response);
        this.cerrar();
      });
  }

  ventanaConfirmacion() {
    const cambioDireccionForm = this.form.get('cambioDireccion')?.value;

    // Aquí buscarías la abreviatura desde tu catálogo
    const tipoSeleccionado = this.tiposDireccion.find(
      (t) => t.idTipoDireccion === +cambioDireccionForm.tipoDireccion
    );
    const abreviatura = tipoSeleccionado?.abreviaturaDireccion || '';

    const direccionFormateada = `
    <div class="text-lg font-ppMoriSemibold text-[#216895]">
      ${abreviatura} ${cambioDireccionForm.direccion} #${
      cambioDireccionForm.numero
    }
    </div>
    <div class="text-sm font-ppMoriRegular text-[#216895]">
      ${cambioDireccionForm.complemento || ''}
    </div>
    <div class="text-sm text-[#216895]">
      ${cambioDireccionForm.barrio || ''}
    </div>
  `;

    Swal.fire({
      title:
        '<p class="text-2xl font-ppMoriSemibold">¿La nueva dirección es correcta?</p>',
      html: `
      <div class="border-2 border-[#6395b5] rounded-lg p-3 my-2 bg-[#edf4f8]">
        ${direccionFormateada}
      </div>
    `,
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText: 'Confirmar',
      customClass: {
        popup: 'rounded-xl p-4',
        confirmButton:
          'bg-black text-white px-4 py-2 rounded  focus:outline-none',
        cancelButton:
          'bg-white border border-black text-gray-700 px-4 py-2 rounded hover:bg-gray-100 focus:outline-none ml-3',
      },
      buttonsStyling: false,
      allowEscapeKey: false,
      allowOutsideClick: false,
      allowEnterKey: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.GuardarCambios();
      }
    });
  }

  onTipoDireccionChange(id: string) {
    const idNumero = +id;

    const tipo = this.tiposDireccion.find(
      (t) => t.idTipoDireccion === idNumero
    );

    if (tipo) {
      this.mostrarInputNumero = !this.ocultarInputPara.includes(idNumero);
      this.textolabel = tipo.descripcion;
    } else {
      // valor por defecto si no se encuentra
      this.mostrarInputNumero = false;
      this.textolabel = 'Dirección';
    }
  }

  isBotonGuardarDeshabilitado(): boolean {
    // Si no hay opción seleccionada
    if (this.form.get('accion')?.value === '0') {
      return true;
    }

    if (this.VerCambioDireccion) {
      return this.form.get('cambioDireccion')?.invalid ?? true;
    }

    if (this.VerEntregaVecino) {
      return this.form.get('entregaVecino')?.invalid ?? true;
    }

    if (this.VerRechazo) {
      return this.form.get('rechazo')?.invalid ?? true;
    }

    if (this.VerNuevoIntentoEntrega) {
      // Si solo hay aceptarTerminos como validación
      return this.form.get('aceptarTerminos')?.invalid ?? true;
    }

    return true;
  }
}
