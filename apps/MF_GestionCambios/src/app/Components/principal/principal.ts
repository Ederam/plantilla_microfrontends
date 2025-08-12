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
  puedeGuardar: boolean = false;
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
  direccionInicial!: any;
  ActorId!: number;
  async ngOnInit() {
    this.form = this.formBuilder.group({
      accion: ['0', Validators.required],
      cambioDireccion: this.formBuilder.group({
        tipoDireccion: ['0', Validators.required],
        direccion: ['', Validators.required],
        numero: ['', Validators.required],
        complemento: [''],
        barrio: [''],
        orientacion: [''], // radio button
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
      this.ActorId = payload.data.IdActor;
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

    // Aplicar configuración según el idTipo
    const config = this.obtenerConfig(seleccionada.idTipo);

    if (config) {
      this.applyConfig(config);

      // Si es tipo 1, llamar al nuevo servicio
      if (seleccionada.idTipo === 1) {
        this.consultarDirecciones();
      }
    } else {
      this.resetFlags();
    }
  }

  private obtenerConfig(idTipo: number): Partial<SeleccionConfig> | null {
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

    return configMap[idTipo] || null;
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

  private consultarDirecciones() {
    this._gestionCambiosService
      .ConsultarDirecciones(this.guidGlobal, this.guiaGlobal)
      .subscribe({
        next: (resp) => {
          this.direccionInicial = resp.resultado
            .flatMap((d: { direcciones: any }) => d.direcciones) // Junta todas las direcciones de todos los objetos
            .filter(
              (res: { idDireccion: number }) => res.idDireccion === this.ActorId
            );
          console.log('Direcciones obtenidas:', resp);
          console.log(
            'Direccion por actor:',
            this.direccionInicial[0].direccion
          );

          let direccionFinal = this.parsearDireccion(
            this.direccionInicial[0].direccion,
            this.tiposDireccion
          );
          // const tipo = this.tiposDireccion.find(
          //   (td: any) => td.abreviaturaDireccion === direccionFinal.abreviatura
          // );

          const partesNormalizadas = this.normalizarDireccion({
            tipoDireccion: direccionFinal?.idTipoDireccion ?? 0,
            direccion: direccionFinal?.direccion ?? '',
            numero: direccionFinal?.numero ?? '',
            complemento: direccionFinal?.complemento ?? '',
          });

          this.form.get('cambioDireccion')?.patchValue(partesNormalizadas);
          // Aquí puedes asignar el resultado a alguna propiedad
        },
        error: (err) => {
          console.error('Error al consultar direcciones', err);
        },
      });
  }

  parsearDireccion(direccion: string, tiposDireccion: any[]) {
    // Normalizamos la entrada
    direccion = direccion.trim();

    // Armamos regex dinámico con abreviaturas y descripciones
    const abrevs = tiposDireccion
      .map((t) => t.abreviaturaDireccion.replace(/\./g, '\\.'))
      .join('|');
    const descs = tiposDireccion
      .map((t) => t.descripcion.replace(/\./g, '\\.'))
      .join('|');

    const regex = new RegExp(
      `^(?<tipo>${abrevs}|${descs})\\s+(?<viaPrincipal>[\\w\\s]+?)\\s*#\\s*(?<numero>[\\w\\s-]+)(?:\\s+(?<complemento>.*))?$`,
      'i'
    );

    const match = direccion.match(regex);
    if (!match?.groups) {
      return null;
    }

    // Buscar idTipoDireccion
    const tipo = match.groups['tipo'].toUpperCase();
    const tipoObj = tiposDireccion.find(
      (t) =>
        t.abreviaturaDireccion.toUpperCase() === tipo ||
        t.descripcion.toUpperCase() === tipo
    );

    return {
      idTipoDireccion: tipoObj?.idTipoDireccion || null,
      direccion: match.groups['viaPrincipal'].trim(),
      numero: match.groups['numero'].trim(),
      complemento: match.groups['complemento']?.trim() || '',
    };
  }

  // parsearDireccion(direccionCompleta: string) {
  //   // Usamos expresión regular simple: [tipo][resto][numero final]
  //   const regex = /^(\w+)\s+(.*?)-\s*(\d+)$/;
  //   const match = direccionCompleta.match(regex);

  //   if (!match) {
  //     return {
  //       abreviatura: '',
  //       direccion: direccionCompleta,
  //       numero: '',
  //     };
  //   }
  //   const tipo = this.tiposDireccion.find(
  //     (td: any) => td.abreviatura === match[1]
  //   );

  //   this.form.get('cambioDireccion')?.patchValue({
  //     tipoDireccion: tipo,
  //     direccion: match[2].trim(),
  //     numero: match[3],
  //   });

  //   return {
  //     abreviatura: match[1], // KR
  //     direccion: match[2].trim(), // 70C # 63A
  //     numero: match[3], // 23
  //   };
  // }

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
      let actual = this.normalizarDireccion(this.haCambiadoDireccion());
      const invalido =
        this.normalizarDireccion(this.form.get('cambioDireccion')?.invalid) ??
        true;
      const sinCambios =
        JSON.stringify(actual) === JSON.stringify(this.direccionInicial);
      // Deshabilitar si está inválido o no hay cambios
      return invalido || sinCambios;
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

  resetearFormulario() {
    this.form.get('cambioDireccion')?.reset({
      tipoDireccion: 0,
      direccion: '',
      numero: '',
      complemento: '',
      barrio: '',
    });
  }

  private normalizarDireccion(valor: any): any {
    const limpio: any = {};
    Object.keys(valor).forEach((key) => {
      limpio[key] = String(valor[key] ?? '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
    });
    return limpio;
  }

  haCambiadoDireccion(): string {
    const actual = this.form.get('cambioDireccion')?.value;
    const tipoDir = this.tiposDireccion.find(
      (t) => t.idTipoDireccion === Number(actual.tipoDireccion)
    );
    const abreviatura = tipoDir ? tipoDir.abreviaturaDireccion : '';
    let direccionNueva =
      `${abreviatura} ${actual.direccion} ${actual.numero} ${actual.orientacion}`.trim();

    return direccionNueva;
  }
}
