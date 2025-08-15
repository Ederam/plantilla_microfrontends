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
import { map, Observable } from 'rxjs';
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
  loading: boolean = false;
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
  payload!: any;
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
        nombreVecino: ['', Validators.required],
        ubicacionVecino: ['', Validators.required],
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

  /**
   * Consulta y actualiza el estado recibido desde TrackingTimeLine
   */
  private async refrescarEstado(): Promise<void> {
    try {
      this.EstadoRecibidoTracking =
        (await this.bus.request<string>('TrackingTimeLine:EmitirEstadoGuia', {
          data: {},
        })) ?? '';
    } catch (error) {
      console.error('Error al refrescar estado:', error);
      this.EstadoRecibidoTracking = '';
    }
  }

  /**
   * Obtiene los tipos de dirección y filtra las opciones según el estado actual
   */
  private CargarTiposDireccion(): void {
    this._gestionCambiosService.ObtenerTipoDireccion().subscribe({
      next: (data: any) => {
        this.tiposDireccion = data.resultado.tiposDireccion;

        if (this.EstadoRecibidoTracking === 'Primer-Intento') {
          this.ValidarEstadoPrimerIntento();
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

  /**
   * Lógica especial para el estado "Primer-Intento"
   */
  private ValidarEstadoPrimerIntento(): void {
    this.bus
      .request<string>('MF_EntregaFallida:obtenerMotivoPrimerIntento', {
        idGuia: this.guiaGlobal,
      })
      .then((motivo) => {
        this.ObjetoMotivo = { idMotivo: +motivo };
        this.consultarConfigMotivo();
      })
      .catch((error) => {
        console.error('Error al obtener motivo de primer intento:', error);
      });
  }

  /**
   * Filtra las opciones según la configuración del motivo recibido
   */
  private consultarConfigMotivo(): void {
    this._gestionCambiosService
      .ValidarMotivoPrimerIntento(this.ObjetoMotivo)
      .subscribe({
        next: (respuesta) => {
          const config = respuesta.resultado.configuraciones[0] ?? {};

          this.opcionesFiltradas = this.opciones
            .filter((op) => config[op.claveHabilitacion] === 1)
            .map(({ claveHabilitacion, ...resto }) => resto);
        },
        error: (err) => {
          console.error('Error al consultar configuración de motivo:', err);
        },
      });
  }

  /**
   * Filtra las opciones según la seleccion
   */
  SeleccionarOpcion(id: string): void {
    const idTipo = Number(id);
    const seleccionada = this.opciones.find((o) => o.idTipo === idTipo);

    if (!seleccionada) {
      this.resetFlags();
      return;
    }

    const config = this.obtenerConfig(idTipo);

    if (!config) {
      this.resetFlags();
      return;
    }

    this.applyConfig(config);

    // Acción extra para tipo 1
    if (idTipo === 1) {
      this.loading = true;
      this.consultarDirecciones().subscribe({
        next: (direccion) => {
          this.direccionInicial = direccion;
          this.patchCambioDireccionForm(direccion);
        },
        error: (err) => console.error('Error al consultar direcciones', err),
        complete: () => (this.loading = false),
      });
    }
  }

  private patchCambioDireccionForm(direccion: any): void {
    if (!direccion) return;

    this.form.get('cambioDireccion')?.patchValue({
      tipoDireccion: direccion.idTipoDireccion ?? 0,
      direccion:
        this.normalizarNumeroYLetra(direccion?.complementoDireccion) ?? '',
      numero: direccion?.numeroDireccion ?? '',
      complemento: direccion?.complemento ?? '',
    });
  }

  /**
   * Mapeo de configuraciones segun la seleccion
   */

  private readonly configMap: Record<number, Partial<SeleccionConfig>> = {
    1: {
      VerContenedor: true,
      VerCambioDireccion: true,
      TituloModal: TITULOS_MODAL.CAMBIO_DIRECCION,
    },
    2: {
      VerContenedor: true,
      VerEntregaVecino: true,
      TituloModal: TITULOS_MODAL.ENTREGA_VECINO,
    },
    3: {
      VerContenedor: true,
      VerRechazo: true,
      TituloModal: TITULOS_MODAL.RECHAZO_ENVIO,
    },
    4: {
      VerContenedor: true,
      VerNuevoIntentoEntrega: true,
    },
  };

  private obtenerConfig(idTipo: number): Partial<SeleccionConfig> | null {
    return this.configMap[idTipo] || null;
  }

  /**
   * Limpieza de configuraciones para garantizar reinicio de proceso
   */
  private resetFlags(): void {
    Object.assign(this, {
      VerContenedor: false,
      VerCambioDireccion: false,
      VerEntregaVecino: false,
      VerNuevoIntentoEntrega: false,
      VerRechazo: false,
      MostrarTitulo: false,
      TituloModal: '',
    });
  }

  /**
   * Aplciar configuracion segun parametros seleccionados
   */
  private applyConfig(config: Partial<SeleccionConfig>): void {
    Object.assign(this, {
      MostrarTitulo: true,
      VerContenedor: config.VerContenedor ?? false,
      VerCambioDireccion: config.VerCambioDireccion ?? false,
      VerEntregaVecino: config.VerEntregaVecino ?? false,
      VerNuevoIntentoEntrega: config.VerNuevoIntentoEntrega ?? false,
      VerRechazo: config.VerRechazo ?? false,
      TituloModal: config.TituloModal ?? '',
    });
  }

  /**
   * Consulta las direcciones asociadas a la guía actual
   * y carga la información en el formulario de cambio de dirección.
   */
  private consultarDirecciones(): Observable<any> {
    return this._gestionCambiosService
      .ConsultarDirecciones(this.guidGlobal, this.guiaGlobal)
      .pipe(
        map((resp) => {
          const direccionInicial =
            resp.resultado
              .flatMap((item: { direcciones: any[] }) => item.direcciones)
              .find(
                (direccion: { idDireccion: number }) =>
                  direccion.idDireccion === 1
              ) || null;
          return direccionInicial;
        })
      );
  }

  /**
   * Cierre de modal
   */
  async cerrar() {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '' /*Se deja en blanco para cerrarlo*/, data: {} }
    );
  }

  /**
   * Confirma los cambios realizados en el formulario.
   * Actualmente se usa SOLO para "Cambio de dirección".
   */
  ConfirmarCambios() {
    // Validar que el formulario tenga los campos obligatorios
    if (this.isBotonGuardarDeshabilitado()) {
      this.marcarCamposSegunAccion();
      this.form.get('aceptarTerminos')?.markAsTouched();
      this.mensajeCamposObligatorios = true;
      return;
    }

    const accion = this.form.get('accion')?.value;
    if (accion === '1') {
      //  Construir el objeto payload para el cambio de dirección
      this.payload = this.construirPayloadCambioDireccion();
    } else {
      //  Construir el objeto payload para entrega a un vecino
      this.payload = this.construirPayloadEntregaVecino();
    }
    console.log('Formulario válido, enviando datos:', this.payload);

    // ✅ Abrir ventana de confirmación
    this.ventanaConfirmacion(accion);
  }

  /**
   * Marca los campos obligatorios como "tocados"
   * según la acción seleccionada.
   */
  private marcarCamposSegunAccion() {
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
        // No hay subform pero igual podría marcar términos si aplica
        break;
    }
  }

  /**
   * Construye el payload con los datos del formulario
   * SOLO para la acción "Cambio de dirección".
   */
  private construirPayloadCambioDireccion() {
    const cambioDireccionForm = this.form.get('cambioDireccion')?.value;

    // Buscar la abreviatura del tipo de dirección
    const tipoDir = this.tiposDireccion.find(
      (t) => t.idTipoDireccion === Number(cambioDireccionForm.tipoDireccion)
    );
    const abreviatura = tipoDir ? tipoDir.abreviaturaDireccion : '';

    return {
      Guid: this.guidGlobal ?? '',
      NumeroGuia: this.guiaGlobal ?? '',
      TipoDireccion: abreviatura,
      NumeroTipoDireccion: cambioDireccionForm.direccion,
      Orientacion: cambioDireccionForm.orientacion,
      Numero: cambioDireccionForm.numero,
      Complemento: cambioDireccionForm.complemento ?? '',
      Barrio: cambioDireccionForm.barrio ?? '',
      TratamientoDatos: this.form.get('aceptarTerminos')?.value ?? false,
    };
  }

  /**
   * Construye el payload con los datos del formulario
   * SOLO para la acción "Entrega a un vecino".
   */
  private construirPayloadEntregaVecino() {
    const cambioDireccionForm = this.form.get('entregaVecino')?.value;
    return {
      IdConsulta: this.guidGlobal ?? '',
      NumeroGuia: this.guiaGlobal ?? '',
      NombresApellidos: cambioDireccionForm.nombreVecino,
      Ubicacion: cambioDireccionForm.ubicacionVecino,
      TratamientoDatos: this.form.get('aceptarTerminos')?.value ?? false,
      TipoUsuario: 1 /*Aca va el id del tipo de usuario remitente o destinatario*/,
    };
  }

  /**
   * Guarda los cambios de dirección llamando al servicio correspondiente.
   */
  GuardarCambios() {
    const accion = this.form.get('accion')?.value;
    const servicioConsumo =
      accion == 1 ? 'GuardarCambioDireccion' : 'GuardarCambioVecino';

    (this._gestionCambiosService as any)
      [servicioConsumo](this.payload)
      .subscribe({
        next: (response: any) => this.procesarRespuestaGuardado(response),
        error: (err: any) => {
          Swal.fire({
            icon: 'error',
            text: err.error.mensaje,
            confirmButtonText: 'Confirmar',
            customClass: {
              popup: 'rounded-xl p-4',
              confirmButton:
                'bg-black text-white px-4 py-2 rounded focus:outline-none',
            },
            allowEscapeKey: false,
            allowOutsideClick: false,
            allowEnterKey: false,
          });
        },
      });
  }

  /**
   * Procesa la respuesta del servicio de guardado.
   * Si es exitosa, cierra la ventana, si no, muestra un mensaje de advertencia.
   */
  private procesarRespuestaGuardado(response: any) {
    if (response.operacionExitosa) {
      this.cerrar(); // Cierra el modal o ventana actual
    } else {
      Swal.fire({
        icon: 'warning',
        text: response.mensaje || 'No se pudo guardar el cambio de dirección.',
        allowEscapeKey: false,
        allowOutsideClick: false,
        allowEnterKey: false,
      });
    }
  }

  /**
   * Función principal que orquesta el proceso de mostrar un modal de confirmación.
   * Según la acción recibida, obtiene el contenido y llama al modal genérico.
   *
   * @param accion - Tipo de acción que se va a confirmar (ej: 'cambioDireccion: 1', 'entregaVecino:2')
   */

  ventanaConfirmacion(accion: string) {
    const { titulo, contenidoHtml } = this.obtenerContenidoModal(accion);

    this.mostrarModal(titulo, contenidoHtml, () => {
      this.GuardarCambios();
    });
  }

  /**
   * Construye y devuelve el contenido del modal según la acción indicada.
   * Se encarga únicamente de la obtención y formateo de los datos para mostrar.
   *
   * @param accion - Tipo de acción que define el contenido del modal.
   * @returns Objeto con `titulo` y `contenidoHtml` listos para el modal.
   */
  private obtenerContenidoModal(accion: string): {
    titulo: string;
    contenidoHtml: string;
  } {
    if (accion === '1') {
      const cambioDireccionForm = this.form.get('cambioDireccion')?.value;
      const tipoSeleccionado = this.tiposDireccion.find(
        (t) => t.idTipoDireccion === +cambioDireccionForm.tipoDireccion
      );
      const abreviatura = tipoSeleccionado?.abreviaturaDireccion || '';

      return {
        titulo: '¿La nueva dirección es correcta?',
        contenidoHtml: `
        <div class="border-2 border-[#6395b5] rounded-lg p-3 my-2 bg-[#edf4f8]">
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
        </div>
      `,
      };
    }

    if (accion === '2') {
      const vecinoForm = this.form.get('entregaVecino')?.value;
      return {
        titulo: '¿La dirección es correcta?',
        contenidoHtml: `
        <div class="border-2 border-[#6395b5] rounded-lg p-3 my-2 bg-[#edf4f8]">
        <div class="text-lg font-ppMoriSemibold text-[#216895]">
           ${vecinoForm.ubicacionVecino || ''}
        </div>
        </div>
        <p class="text-md text-gray-600 mt-2">
          Recuerda que esta dirección no reemplaza la dirección principal de entrega
        </p>      
    `,
      };
    }

    // Default
    return { titulo: '', contenidoHtml: '' };
  }

  /**
   * Muestra un modal genérico con SweetAlert2.
   * No se encarga de generar el contenido, solo lo recibe y lo presenta.
   *
   * @param titulo - Título a mostrar en el modal.
   * @param contenidoHtml - Contenido HTML que se renderiza dentro del modal.
   * @param onConfirm - Callback que se ejecuta cuando el usuario confirma.
   */
  private mostrarModal(
    titulo: string,
    contenidoHtml: string,
    onConfirm: () => void
  ) {
    Swal.fire({
      title: `<p class="text-2xl font-ppMoriSemibold">${titulo}</p>`,
      html: contenidoHtml,
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText: 'Confirmar',
      customClass: {
        popup: 'rounded-xl p-4',
        confirmButton:
          'bg-black text-white px-4 py-2 rounded focus:outline-none',
        cancelButton:
          'bg-white border border-black text-gray-700 px-4 py-2 rounded hover:bg-gray-100 focus:outline-none ml-3',
      },
      buttonsStyling: false,
      allowEscapeKey: false,
      allowOutsideClick: false,
      allowEnterKey: false,
    }).then((result) => {
      if (result.isConfirmed) {
        onConfirm();
      }
    });
  }

  /**
   * Evento que se ejecuta cuando el usuario cambia el tipo de dirección en el formulario.
   * Actualiza el estado de la UI (mostrar/ocultar campos) y la etiqueta del campo de número.
   *
   * @param id - ID del tipo de dirección seleccionado (en formato string).
   */
  onTipoDireccionChange(id: string) {
    // 1︝ Convertir el id recibido a número para hacer comparaciones
    const idNumero = +id;

    // 2︝ Buscar en la lista el tipo de dirección que coincida con el id seleccionado
    const tipo = this.tiposDireccion.find(
      (t) => t.idTipoDireccion === idNumero
    );

    if (tipo) {
      // 3︝ Si se encontró el tipo, decidir si mostrar el input de número
      //    "ocultarInputPara" es una lista de IDs donde no se muestra el campo número
      this.mostrarInputNumero = !this.ocultarInputPara.includes(idNumero);

      // 4︝ Cambiar el texto de la etiqueta al nombre/descripcion del tipo de dirección
      this.textolabel = tipo.descripcion;
    } else {
      // 5︝ Si no se encontró, usar valores por defecto
      this.mostrarInputNumero = false;
      this.textolabel = 'Dirección';
    }
  }

  /**
   * Determina si el botón de "Guardar" debe estar deshabilitado según
   * la acción seleccionada y el estado de validación de los subformularios.
   *
   * @returns {boolean} - `true` si el botón debe estar deshabilitado, `false` si está habilitado.
   */
  isBotonGuardarDeshabilitado(): boolean {
    // 1︝ Si no se ha seleccionado ninguna acción
    if (this.form.get('accion')?.value === '0') {
      return true;
    }

    // 2︝ Cambio de Dirección
    if (this.VerCambioDireccion) {
      const invalido = this.form.get('cambioDireccion')?.invalid ?? true;

      const direccionInicial = this.normalizarDireccionTexto(
        this.direccionInicial?.direccion ?? ''
      );

      const direccionActual = this.normalizarDireccionTexto(
        this.haCambiadoDireccion()
      );

      const sinCambios = direccionActual === direccionInicial;

      return invalido || sinCambios;
    }

    // 3︝ Entrega a Vecino
    if (this.VerEntregaVecino) {
      return this.form.get('entregaVecino')?.invalid ?? true;
    }

    // 4︝ Rechazo
    if (this.VerRechazo) {
      return this.form.get('rechazo')?.invalid ?? true;
    }

    // 5︝ Nuevo Intento de Entrega
    if (this.VerNuevoIntentoEntrega) {
      return this.form.get('aceptarTerminos')?.invalid ?? true;
    }

    return true;
  }

  /**
   * Resetea todos los subformularios y campos del formulario principal
   * a sus valores iniciales definidos.
   *
   * Útil cuando se cambia la acción seleccionada o cuando se quiere
   * limpiar el estado previo antes de cargar nuevos datos.
   */
  resetearFormulario(): void {
    // 🔹 Resetea el subformulario de Cambio de Dirección
    this.form.get('cambioDireccion')?.reset({
      tipoDireccion: '0',
      direccion: '',
      numero: '',
      complemento: '',
      barrio: '',
      orientacion: '',
    });

    // 🔹 Resetea el subformulario de Entrega a Vecino
    this.form.get('entregaVecino')?.reset({
      nombre: '',
      ubicacion: '',
    });

    // 🔹 Resetea el subformulario de Rechazo
    this.form.get('rechazo')?.reset({
      motivo: '0',
      observaciones: '',
    });
  }

  /**
   * Construye la dirección completa actual desde el formulario
   * aplicando la normalización necesaria y usando la abreviatura correcta.
   *
   * @returns {string} Dirección actual normalizada y concatenada.
   */
  haCambiadoDireccion(): string {
    // 1. Obtener los valores actuales del subformulario "cambioDireccion"
    const actual = this.form.get('cambioDireccion')?.value;

    // 2. Buscar en el catálogo el tipo de dirección seleccionado
    const tipoDir = this.tiposDireccion.find(
      (t) => t.idTipoDireccion === Number(actual.tipoDireccion)
    );

    // 3. Normalizar el campo 'direccion' para evitar que empiece por una letra
    const direccionNormalizada = this.normalizarNumeroYLetra(actual.direccion);

    // 4. Obtener la abreviatura (ej. 'CLL', 'CRA', etc.), o cadena vacía si no existe
    const abreviatura = tipoDir ? tipoDir.abreviaturaDireccion : '';

    // 5. Construir la dirección final concatenando abreviatura y demás campos
    //    - Se incluyen: abreviatura, dirección, número, complemento y orientación
    //    - El .trim() asegura que no haya espacios extra si algún campo está vacío
    const direccionNueva =
      `${abreviatura} ${direccionNormalizada} ${actual.numero} ${actual.complemento} ${actual.orientacion}`.trim();

    // 6. Retornar la dirección armada
    return direccionNueva;
  }

  /**
   * Normaliza un valor que contiene números y letras.
   *
   * Reglas:
   * - Si el valor es nulo o vacío, devuelve una cadena vacía.
   * - Elimina espacios al inicio y final, y convierte todo a mayúsculas.
   * - Si el valor comienza con una letra seguida de un número (por ejemplo: A123),
   *   se elimina la letra y se conserva solo el número.
   * - En cualquier otro caso, devuelve el valor normalizado tal cual.
   *
   * @param valor Texto a normalizar.
   * @returns Valor normalizado según las reglas.
   */
  private normalizarNumeroYLetra(valor: string): string {
    // Validación inicial: si no hay valor, retornamos cadena vacía
    if (!valor) return '';

    // Quitar espacios innecesarios y convertir a mayúsculas
    valor = valor.trim().toUpperCase();

    // Expresión regular:
    // ^[A-Z]   → la cadena comienza con una letra (A-Z)
    // (\d+)    → seguido de uno o más dígitos, que capturamos en un grupo
    const match = valor.match(/^[A-Z](\d+)/);

    // Si cumple el patrón, devolvemos solo el número capturado
    if (match) {
      return match[1];
    }

    // Si no coincide con el patrón, devolvemos el valor tal cual
    return valor;
  }

  // Diccionario de equivalencias entre abreviaturas y descripciones
  private readonly equivalenciasDireccion: Record<string, string> = {
    CALLE: 'CL',
    CLL: 'CL',
    CARRERA: 'CR',
    AVENIDA: 'AV',
    TRANSVERSAL: 'TV',
    // Agrega las demás equivalencias aquí
  };

  /**
   * Normaliza y estandariza el texto de una dirección.
   *
   * Proceso:
   * 1. Convierte todo a mayúsculas.
   * 2. Sustituye símbolos como "#" por espacio.
   * 3. Elimina espacios múltiples.
   * 4. Reduce abreviaturas repetidas (CLL → CL, CRR → CR, etc.).
   * 5. Elimina la letra "N" suelta (común en direcciones mal escritas).
   * 6. Sustituye palabras completas por abreviaturas correctas (según equivalencias).
   * 7. Separa letras y números pegados (CL38 → CL 38).
   * 8. Limpia espacios sobrantes.
   * 9. Corrige abreviaturas con letras repetidas.
   *
   * @param valor Texto original de la dirección.
   * @returns Dirección normalizada y limpia.
   */
  private normalizarDireccionTexto(valor: string): string {
    // Si no hay valor, retornar vacío
    if (!valor) return '';

    // 1. Conversión inicial: mayúsculas y limpieza básica de caracteres
    let texto = valor
      .toUpperCase() // Todo a mayúsculas
      .replace(/#/g, ' ') // Reemplaza "#" por espacio
      .replace(/\s+/g, ' ') // Reemplaza múltiples espacios por uno
      .replace(/\b(CLL|CR|AV|TV)\1?\b/g, '$1') // Reduce abreviaturas repetidas (CLL → CL, CRR → CR, etc.)
      .replace(/\bN\b/g, '') // Elimina la "N" suelta
      .trim();

    // 2. Sustituir palabras completas por abreviaturas correctas
    //    Usamos el mapa `equivalenciasDireccion` definido en la clase
    Object.entries(this.equivalenciasDireccion).forEach(
      ([completo, abreviatura]) => {
        const regex = new RegExp(`\\b${completo}\\b`, 'g');
        texto = texto.replace(regex, abreviatura);
      }
    );

    // 3. Separar letras y números pegados (ej: CL38 → CL 38)
    texto = texto.replace(/([A-Z]+)(\d+)/g, '$1 $2');

    // 4. Eliminar nuevamente letras sueltas irrelevantes como "N"
    texto = texto.replace(/\bN\b/g, '');

    // 5. Limpieza final de espacios
    texto = texto.replace(/\s+/g, ' ').trim();

    // 6. Corrección final de abreviaturas repetidas o con letras extra
    texto = texto
      .replace(/\b(CLL)l?\b/g, 'CL') // CLL o CLLl → CL
      .replace(/\b(CR)R?\b/g, 'CR') // CRR → CR
      .replace(/\b(AV)V?\b/g, 'AV') // AVV → AV
      .replace(/\b(TV)V?\b/g, 'TV'); // TVV → TV

    return texto;
  }
}
