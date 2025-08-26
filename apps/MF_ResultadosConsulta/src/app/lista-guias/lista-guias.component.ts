import {
  Component,
  OnInit,
  inject,
  ElementRef,
  QueryList,
  ViewChildren,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { GuiaCardComponent } from '../guia-card/guia-card.component';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosResultadoConsulta';
import { ConsultarGuiasService } from '../services/consultar-guias-service';
import { Resultado } from 'shared/src/lib/interfaces/resultado.interface';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { consultarNovedadRutaService } from '../services/consultar-novedades-ruta';
import { envoltorio } from '../Interfaces/envoltorio';
import { HttpStatusCode } from '@angular/common/http';
import { novedadesRuta } from '../Interfaces/novedades-ruta';
import { environment } from '../../environments/environment';

type TrackingData = {
  estadoActual?: { nombre?: string };
  estado?: string;
};

type TrackingResult = { ok: boolean; data?: TrackingData; mensaje?: string };

@Component({
  selector: 'app-lista-guias',
  standalone: true,
  imports: [CommonModule, GuiaCardComponent],
  templateUrl: './lista-guias.component.html',
  styleUrls: ['./lista-guias.component.scss'],
})
export class ListaGuiasComponent implements OnInit {
  router = inject(Router);
  cdr = inject(ChangeDetectorRef);

  guias: any[] = [];
  seleccionada = '';
  guidData: Resultado | undefined;
  cantGuias = 0;
  guiasConNovedad: Map<string, string> = new Map();

  @ViewChildren('guiaCard', { read: ElementRef })
  guiaCards!: QueryList<ElementRef>;

  private destinoGuia = '';
  private bus = inject(MessageBusService);
  private servicio = inject(ConsultarGuiasService);
  private servicioNovedades = inject(consultarNovedadRutaService);

  // ========= Helpers BUS =========
  private delay(ms: number) {
    return new Promise((res) => setTimeout(res, ms));
  }

  private async enviarDestinoConReintentos(destinoGuia: string, intentos = 4) {
    console.log('ENTRADA enviarDestinoConReintentos');
    
    for (let i = 1; i <= intentos; i++) {
      try {
        const resp = await this.bus.request<RespuestaDto>(
          'MF_ResultadosConsulta:enviarDestino',
          { destinoGuia }
        );
        console.log(`[ListaGuias] enviarDestino ACK intento ${i}:`, resp);
        return;
      } catch (e) {
        console.warn(`[ListaGuias] enviarDestino fallo intento ${i}:`, e);
        await this.delay(200 * i); // backoff simple
      }
    }
    console.error('[ListaGuias] enviarDestino agotó reintentos');
  }

  // ===============================

  async ngOnInit(): Promise<void> {
    // A) Handler para “pull” (EntregaFallida pide el destino cuando está lista)
    this.bus.handle(
      'MF_ResultadosConsulta:solicitarDestino',
      async (_payload: any) => {
        const guiaSel = this.guias.find((g) => g.numero === this.seleccionada);
        const destinoGuia = guiaSel?.destinoGuia ?? this.destinoGuia ?? '';
        console.log('[ListaGuias] solicitarDestino -> retorno:', destinoGuia);
        return { destinoGuia };
      }
    );

    // B) Flujo normal de carga de guías
    this.guidData = await this.bus.request<Resultado>(
      'MF_ResultadoConsulta:ready',
      []
    );

    this.servicio
      .getGuias(this.guidData.GUID)
      .pipe(catchError(() => of(null)))
      .subscribe({
        next: async (resp) => {
          if (resp && resp.resultado?.guias) {
            this.cantGuias = resp.resultado.guias.length;

            this.guias = await Promise.all(
              resp.resultado.guias.map(async (g: any) => {
                const estado = g.preenvio
                  ? 'Por iniciar'
                  : await this.tieneNovedadesEnRuta(g.numeroGuia, g.estadoGuia);

                const destinoGuia =
                  this.capitalizarPrimeraLetra(g.descripcionCiudadDestino) +
                  ', ' +
                  this.capitalizarPrimeraLetra(g.departamentoDestino);

                return {
                  numero: g.numeroGuia.toString(),
                  estado,
                  preenvio: g.preenvio,
                  fechaPreenvio: g.fechaPreenvio,
                  estadoClass: this.mapearEstadoAGuardilla(estado),
                  destinoGuia,
                  origen: {
                    fecha: this.formatoFecha(g.fechaCreacion),
                    ciudad: this.capitalizarPrimeraLetra(
                      g.descripcionCiudadOrigen
                    ),
                    departamento: this.capitalizarPrimeraLetra(
                      g.departamentoOrigen
                    ),
                    direccion: g.direccionRemitenteEnm,
                    remitente: g.emailRemitenteEnm,
                  },
                  destino: {
                    fecha: this.formatoFecha(g.fechaEstimadaEntrega),
                    ciudad: this.capitalizarPrimeraLetra(
                      g.descripcionCiudadDestino
                    ),
                    departamento: this.capitalizarPrimeraLetra(
                      g.departamentoDestino
                    ),
                    direccion: g.direccionDestinatarioEnm,
                    destinatario: g.emailDestinatarioEnm,
                  },
                };
              })
            );
            console.log('Guías cargadas:', this.guias);

            // Seleccionar 1ra guía y preparar destino
            this.seleccionada = this.guias[0]?.numero ?? '';
            const datosGuia = resp.resultado.guias.find(
              (guia) => guia.numeroGuia ?? '' === this.seleccionada
            );
            // const gSelApi = resp.resultado.guias.find(
            //   (guia) => guia.numeroGuia?.toString() === this.seleccionada
            // );

            if (datosGuia) {
              this.destinoGuia =
                this.capitalizarPrimeraLetra(
                  datosGuia.descripcionCiudadDestino
                ) +
                ', ' +
                this.capitalizarPrimeraLetra(datosGuia.departamentoDestino);
              console.log(`[ListaGuias] Destino (ini): ${this.destinoGuia}`);
            }

            // Abre pantalla correspondiente y emite tracking + push robusto
            await this.seleccionarGuia(
              this.seleccionada,
              this.guias[0]?.estado ?? '',
              datosGuia?.preenvio ?? false,
              datosGuia?.fechaEstimadaEntrega ?? '',
              datosGuia?.fechaPreenvio ?? '',
              this.destinoGuia ?? ''
            );

            // Actualiza badge de estado desde tracking
            this.actualizarEstadoDesdeTracking(this.seleccionada);
          } else {
            this.bus.request<RespuestaDto>('MF_Orquestador:irInicio', {});
          }
        },
        error: (err) => console.error('Error cargando guías:', err),
      });
  }

  async emitirGuiaTracking(
    guia: string,
    estado: string,
    esPreenvio: boolean,
    fechaEstimadaEntrega: string,
    fechaPreenvio: string,
    destinoGuia: string
  ) {
    console.log(
      `[ListaGuias] emitirGuiaTracking: ${guia}, ${estado}, ${esPreenvio}, ${fechaEstimadaEntrega}, ${fechaPreenvio}, ${destinoGuia}`);
    
    await this.bus.request<RespuestaDto>('MF_TrackingGrafico:guiaConsultar', {
      guia,
      esPreenvio,
      fechaPreenvio,
    });
    console.log(`[ListaGuias] guiaConsultar ACK (${guia})`);

    this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:guardarGuiaGlobal',
      {
        guia,
        estado,
        esPreenvio,
        fechaEstimadaEntrega,
        cantidadGuias: this.cantGuias,
        destinoGuia,
      }
    );

    console.log(`[ListaGuias] destino a enviar: ${destinoGuia}`);
    if (estado === '1º Intento Entrega') {
      this.enviarDestinoConReintentos(destinoGuia);
    }
    
    console.log(`[ListaGuias] DESPUES DE enviarDestinoConReintentos`);
  }

  /**
   *  Verifica si la guia tiene alguna novedad
   *  Tener en cuenta que aunque el metodo no funcione no arroja errores
   * @param guia
   * @param estadoGuia
   * @returns estado de la guia
   */
  async tieneNovedadesEnRuta(
    guia: string,
    estadoGuia: string
  ): Promise<string> {
    if (estadoGuia != environment.estados.estadoViajando) return estadoGuia;

    try {
      const respuestaNovedades = await this.servicioNovedades.getNovedadesRuta(
        guia
      );

      if (
        respuestaNovedades.statusCode != HttpStatusCode.Ok ||
        respuestaNovedades.resultado === undefined ||
        respuestaNovedades.resultado[0].tieneNovedadRuta === false
      ) {
        return estadoGuia;
      }

      await this.enviarDatosMapa(respuestaNovedades.resultado[0]);
      this.guiasConNovedad.set(
        guia,
        respuestaNovedades.resultado[0].descripcionNovedad
      );
      return environment.estados.estadoNovedad;
    } catch (error) {
      return estadoGuia;
    }
  }

  verificarNovedadesEnRutaObtenidas(guia: string) {
    const tieneNovedad = this.guiasConNovedad.get(guia) ?? '';
    if (tieneNovedad != '') {
      this.enviarDatosMapa({
        tieneNovedadRuta: true,
        descripcionNovedad: tieneNovedad,
      });
    }
  }

  async enviarDatosMapa(novedades: novedadesRuta) {
    try {
      await this.bus.request<TrackingResult>('MF_Mapa:RecibirNovedad', {
        mensaje: novedades.descripcionNovedad,
      });
    } catch (error) {
      return;
    }
  }

  async verPantallaNueva(pantalla: number, guia: string) {
    const objEnviar = { guia };
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      {
        accion:
          pantalla == 1
            ? 'Entrega-Fallida'
            : pantalla == 2
            ? 'Reclamo-Oficina:validEstGuia'
            : 'Devuelto-Remitente:obtenerGuia',
        data: objEnviar,
      }
    );
  }

  async cerrarModal() {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '', data: [] }
    );
  }

  async seleccionarGuia(
    numero: string,
    estado: string,
    esPreenvio: boolean,
    fechaEstimadaEntrega: string,
    fechaPreenvio: string,
    destinoGuia: string
  ): Promise<void> {
    
    
    this.seleccionada = numero;

    // Abrir pantalla correspondiente
    const est = estado.toLowerCase();
    if (est === '1º intento entrega' || est === '2º intento entrega') {
      await this.verPantallaNueva(1, numero);
    } else if (est === 'reclamar en oficina') {
      await this.verPantallaNueva(2, numero);
    } else if (est === 'devuelto al remitente') {
      await this.verPantallaNueva(3, numero);
    } else {
      await this.cerrarModal();
    }
    
    this.verificarNovedadesEnRutaObtenidas(numero);
    
    // Emitir tracking + “push” robusto de destino
    await this.emitirGuiaTracking(
      this.seleccionada,
      estado,
      esPreenvio,
      fechaEstimadaEntrega,
      fechaPreenvio,
      destinoGuia
    );
    console.log('Inicio en seleccionarGuia DESPUES de emitirGuiaTracking:');
    // Mover guía seleccionada al tope
    console.log(`En seleccionarGuia inicio mover guia al tope`);
    
    const guiaEncontrada = this.guias.find((g) => g.numero === numero);
    this.guias = guiaEncontrada
      ? [guiaEncontrada, ...this.guias.filter((g) => g.numero !== numero)]
      : this.guias;

    setTimeout(() => {
      this.cdr.detectChanges();
      const elemento = document.getElementById(`guia-${numero}`);
      console.log('Elemento a scrollear:', elemento);
      
      if (elemento) this.scrollConCompensacion(elemento, -80);
    }, 100);
  }

  // === Integración con MF_TrackingGrafico ===
  private async actualizarEstadoDesdeTracking(numero: string) {
    try {
      const trackingResp = await this.bus.request<TrackingResult>(
        'MF_TrackingGrafico:getEstadoGuia',
        { numeroGuia: String(numero) }
      );
      if (!trackingResp?.ok || !trackingResp.data) return;

      // Ajusta este path según tu TrackingResponse real
      const estado =
        trackingResp.data?.estadoActual?.nombre ??
        trackingResp.data?.estado ??
        '';

      const idx = this.guias.findIndex((g) => g.numero === numero);
      if (idx >= 0) {
        const estadoClass = this.mapearEstadoAGuardilla(estado);
        this.guias = this.guias.map((g) =>
          g.numero === numero ? { ...g, estado, estadoClass } : g
        );
        this.cdr.detectChanges();
      }
    } catch (e) {
      console.error('[ListaGuias] Error consultando tracking:', e);
    }
  }

  // === Utilidades ===
  capitalizarPrimeraLetra(texto: string): string {
    if (!texto) return '';
    return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
  }

  formatoFecha(fecha: string): string {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  mapearEstadoAGuardilla(estado: string): string {
    if (!estado) return 'bg-gray-200 text-gray-700';
    const estadoNormalizado = estado
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    switch (estadoNormalizado) {
      // Verde = entregado
      case 'entregado':
        return 'bg-verdeInicial text-verde';
      //Rojo = problemas / fallos / devoluciones
      case 'devuelto al remitente':
        return 'bg-rojoInicial text-rojo';
      // Ámbar
      case 'intento de entrega':
      case '1º intento de entrega':
      case '2º intento de entrega':
      case '1º intento entrega':
      case '2º intento entrega':
      case environment.estados.estadoNovedad.toLocaleLowerCase():
        return 'bg-ambarInicial text-ambar';
      // Azul = en proceso / sin problemas
      case 'bodega de destino            ':
      case 'viajando   ':
      case 'bodega de origen':
      case 'recibimos tu envio':
      case 'por iniciar':
      case 'reclamar en oficina':
      case 'en camino hacia ti':
        return 'bg-azulInicial text-azulInformativo';
      default:
        return 'bg-gray-200 text-gray-700';
    }
  }

  /**
   * obtiene la posicion del objeto referencia en el DOM y le resta la compensacion
   * @param target referencia del elemento al cual se le va a hacer scroll
   * @param compensacion parametro de compensacion en la parte superior que se le va a aplicar
   */
  scrollConCompensacion(target: Element, compensacion = -50) {
    console.log('Entrada metodo scrollConCompensacion');
    
    const scroller = this.ScrollablePadre(target);
    const tRect = target.getBoundingClientRect();
    const sRect =
      scroller === document
        ? { top: 0 }
        : (scroller as HTMLElement).getBoundingClientRect();

    const currentScrollTop =
      scroller === document
        ? window.pageYOffset
        : (scroller as HTMLElement).scrollTop;

    const top = currentScrollTop + (tRect.top - sRect.top) + compensacion;

    if (scroller === document) {
      window.scrollTo({ top, behavior: 'smooth' });
    } else {
      (scroller as HTMLElement).scrollTo({ top, behavior: 'smooth' });
    }
  }

  /**
   * busca por medio de html el componente padre que contiene el elemento seleccionado
   * @param el es el elemento seleccionado
   * @returns
   */
  ScrollablePadre(el: Element | null): HTMLElement | Document {
    let node: any = el;
    while (node) {
      if (node instanceof ShadowRoot) node = node.host;
      if (node instanceof HTMLElement) {
        const style = getComputedStyle(node);
        const canScrollY = /(auto|scroll)/.test(style.overflowY);
        if (canScrollY && node.scrollHeight > node.clientHeight) return node;
        node = node.parentNode || (node.getRootNode() as ShadowRoot);
        continue;
      }
      if (node === document || node === document.documentElement) break;
      node = node.parentNode || null;
    }
    return document;
  }
}
