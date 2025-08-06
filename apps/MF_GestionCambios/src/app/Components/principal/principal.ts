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
  OpcionAccion,
  RespuestaDto,
  SeleccionConfig,
  TipoDireccion,
  TipoDireccionConfig,
  TITULOS_MODAL,
} from '../../Modelos/ModelosGestionCambios';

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
  ActorValidacion!: string;
  textolabel: string = 'Dirección';

  ngOnInit() {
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
      console.log('guia: ', guia);
    });

    this.bus.handle('MF_GestionCambios:recibirGuia', async (payload: any) => {
      console.log('Acción recibida:', payload);
      this.ActorValidacion = payload.data.actor;
    });

    this.bus.handle(
      'MF_EvidenciasNovedades:activarContador',
      async (payload: any) => {
        console.log('Acción recibida:', payload);
      }
    );

    this.CargarInformacionGeneral();
  }

  CargarInformacionGeneral(): void {
    this._gestionCambiosService.obtenerOpciones().subscribe({
      next: (data) => {
        this.opciones = data;
        this.CargarTiposDireccion();
      },
      error: (err) => {
        console.error('Error al obtener opciones:', err);
      },
    });
  }

  CargarTiposDireccion(): void {
    this._gestionCambiosService.ObtenerTipoDireccion().subscribe({
      next: (data: any) => {
        this.tiposDireccion = data.resultado.tiposDireccion;
      },
      error: (err) => {
        console.error('Error al obtener tipos de dirección:', err);
      },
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

  async cerrar() {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '' /*Se deja en blanco para cerrarlo*/, data: {} }
    );
  }

  GuardarCambios() {
    const accion = this.form.get('accion')?.value;

    let subForm: FormGroup | null = null;

    switch (accion) {
      case '1': // Cambio de dirección
        subForm = this.form.get('cambioDireccion') as FormGroup;
        break;
      case '2': // Entrega a vecino
        subForm = this.form.get('entregaVecino') as FormGroup;
        break;
      case '3': // Rechazo
        subForm = this.form.get('rechazo') as FormGroup;
        break;
      default:
        this.mensajeCamposObligatorios = true;
        return;
    }

    // También validar términos si aplica
    const terminosAceptados = this.form.get('aceptarTerminos')?.valid;

    if (!subForm.valid || !terminosAceptados) {
      subForm.markAllAsTouched();
      this.form.get('aceptarTerminos')?.markAsTouched();
      this.mensajeCamposObligatorios = true;
      return;
    }

    this.mensajeCamposObligatorios = false;

    // Aquí envías solo lo necesario
    console.log('Acción:', accion);
    console.log('Datos del subformulario:', subForm.value);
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
}
