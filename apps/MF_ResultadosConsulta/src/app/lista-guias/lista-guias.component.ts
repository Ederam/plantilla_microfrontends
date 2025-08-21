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
  // Agrega aquí otras propiedades si las necesitas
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
  //private Destino = '';
  // private Ciudad = '';
  // private Fecha = '';
  // private Departamento = '';
  // private Direccion = '';
  private EstadoGuia = '';

  router = inject(Router);
  cdr = inject(ChangeDetectorRef);

  guias: any[] = [];
  seleccionada = '';
  guidData: Resultado | undefined;
  cantGuias = 0;
  guiasConNovedad: Map<string, string> = new Map();

  @ViewChildren('guiaCard', { read: ElementRef })
  guiaCards!: QueryList<ElementRef>;

  private bus = inject(MessageBusService);
  private servicio = inject(ConsultarGuiasService);
  private servicioNovedades = inject(consultarNovedadRutaService);

  async ngOnInit(): Promise<void> {
    this.guidData = await this.bus.request<Resultado>(
      'MF_ResultadoConsulta:ready',
      []
    );

    this.servicio
      .getGuias(this.guidData.GUID)
      .pipe(catchError(() => of(null)))
      .subscribe({
        next: async (resp) => {
          console.log('Respuesta de guías:', resp);

          if (resp && resp.resultado?.guias) {
            this.cantGuias = resp.resultado.guias.length;

            this.guias = await Promise.all(
              resp.resultado.guias.map(async (g: any) => {
                const estado = g.preenvio
                  ? 'Por iniciar'
                  : await this.tieneNovedadesEnRuta(g.numeroGuia, g.estadoGuia);

                this.bus.handle(
                  'TrackingTimeLine:EmitirEtapaGuia',
                  async () => {
                    return this.EstadoGuia || '';
                  }
                );
                console.log('this.EstadoGuia:', this.EstadoGuia);
                console.log('ESTADO EN LISTA GUIAS:', estado);
                this.EstadoGuia = estado;

                // this.Destino =
                //   this.capitalizarPrimeraLetra(g.descripcionCiudadDestino) +
                //   ', ' +
                //   this.capitalizarPrimeraLetra(g.departamentoDestino);
                // console.log('Destino Armado en Lista guias:', this.Destino);

                return {
                  numero: g.numeroGuia.toString(),
                  estado: estado,
                  preenvio: g.preenvio,
                  estadoClass: this.mapearEstadoAGuardilla(estado),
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

            // // justo después de construir this.guias
            // console.log('Destino (primera guía):', this.guias[0]?.destino);

            // // Selecciona primera guía y sincroniza tracking
            this.seleccionada = this.guias[0]?.numero ?? '';
            // console.log('Guía seleccionada inicialmente:', this.seleccionada);

            // // si quieres el destino de la guía seleccionada:
            // const guiaSel = this.guias.find(
            //   (g) => g.numero === this.seleccionada
            // );
            // console.log('Destino de seleccionada:', guiaSel?.destino);

            const datosGuia = resp.resultado.guias.find(
              (guia) => guia.numeroGuia ?? '' === this.seleccionada
            );
            this.seleccionarGuia(
              this.seleccionada,
              this.guias[0]?.estado ?? '',
              datosGuia?.preenvio ?? false,
              datosGuia?.fechaEstimadaEntrega ?? '',
              datosGuia?.fechaPreenvio ?? ''
              //this.Destino ?? ''
            );

            //this.emitirGuiaTracking(this.seleccionada, this.guias[0]?.estado);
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
    destinoTexto: string
  ) {
    await this.bus.request<RespuestaDto>('MF_TrackingGrafico:guiaConsultar', {
      guia,
      esPreenvio,
      fechaPreenvio,
      destino: destinoTexto,
    });

    // Emitir el destino actual de la guía para el componente de entrega fallida
    // await this.bus.request<RespuestaDto>(
    //   'MF_Orquestador_EntregaFallida:destinoGuiaCardGlobal',
    //   {
    //     guia: guia,
    //     destino: this.Destino,
    //   }
    // );

    // 2) ping MF EntregaFallida para evitar disparar a vacío
    await this.bus
      .request('MF_Orquestador_EntregaFallida:ready', {}, 375)
      .catch(() => {
        console.warn(
          '[emitirGuiaTracking] MF_Orquestador_EntregaFallida no está listo'
        );
      });

    // envía SIEMPRE el destino actual
    await this.bus.request<RespuestaDto>(
      'MF_Orquestador_EntregaFallida:destinoGuiaCardGlobal',
      { guia, destino: destinoTexto },
      4000
    );

    // console.log('ENTREGA FALLIDA ANTES DE EMITIR destino :::', destino);
    // // 3) enviar destino
    // await this.bus.request<RespuestaDto>(
    //   'MF_Orquestador_EntregaFallida:destinoGuiaCardGlobal',
    //   { guia, destino },
    //   4000
    // );

    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:guardarGuiaGlobal',
      {
        guia: guia,
        estado: estado,
        esPreenvio: esPreenvio,
        fechaEstimadaEntrega: fechaEstimadaEntrega,
        cantidadGuias: this.cantGuias,
      }
    );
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
    try {
      const respuestaNovedades = await this.servicioNovedades.getNovedadesRuta(
        guia
      );

      if (respuestaNovedades.statusCode != HttpStatusCode.Ok) {
        return estadoGuia;
      }

      const novedades: novedadesRuta = JSON.parse(
        JSON.stringify(respuestaNovedades.resultado[0])
      );

      if (novedades.tieneNovedadRuta === false) {
        return estadoGuia;
      }

      await this.enviarDatosMapa(novedades);
      console.log('paso a enviarmapa');

      return environment.estados.estadoNovedad;
    } catch (error) {
      return estadoGuia;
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
            : 'Devuelto-Remitente',
        data: objEnviar,
      }
    );
  }

  async cerrarModal() {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      {
        accion: '',
        data: [],
      }
    );
  }

  seleccionarGuia(
    numero: string,
    estado: string,
    esPreenvio: boolean,
    fechaEstimadaEntrega: string,
    fechaPreenvio: string
    //destino: string
  ): void {
    this.seleccionada = numero;
    if (
      estado.toLowerCase() == '1º intento entrega' ||
      estado.toLowerCase() == '2º intento entrega'
    ) {
      this.verPantallaNueva(1, numero);
    } else if (estado.toLowerCase() == 'reclamar en oficina') {
      this.verPantallaNueva(2, numero);
    } else if (estado.toLowerCase() == 'devuelto al remitente') {
      this.verPantallaNueva(3, numero);
    } else {
      this.cerrarModal();
    }

    // 👉 OBTÉN el destino de la guía seleccionada (NO uses variables globales)
    const guiaSel = this.guias.find((g) => g.numero === numero);
    // arma el texto como quieres mostrarlo en Entrega Fallida: "Departamento, Ciudad"
    const destinoTexto =
      guiaSel && guiaSel.destino
        ? `${this.capitalizarPrimeraLetra(
            guiaSel.destino.departamento
          )}, ${this.capitalizarPrimeraLetra(guiaSel.destino.ciudad)}`
        : '';

    this.emitirGuiaTracking(
      this.seleccionada,
      estado,
      esPreenvio,
      fechaEstimadaEntrega,
      fechaPreenvio,
      destinoTexto
    );

    const guiaEncontrada = this.guias.find((g) => g.numero === numero);
    this.guias = guiaEncontrada
      ? [guiaEncontrada, ...this.guias.filter((g) => g.numero !== numero)]
      : this.guias;

    setTimeout(() => {
      this.cdr.detectChanges();
      const elemento = document.getElementById(`guia-${numero}`);
      if (elemento) {
        this.scrollConCompensacion(elemento, -80);
      }
    }, 100);
  }

  // === Integración con MF_TrackingGrafico ===
  private async actualizarEstadoDesdeTracking(numero: string) {
    try {
      const trackingResp = await this.bus.request<TrackingResult>(
        'MF_TrackingGrafico:getEstadoGuia',
        { numeroGuia: String(numero) }
      );

      if (!trackingResp?.ok || !trackingResp.data) {
        console.warn(
          '[ListaGuias] Tracking no disponible:',
          trackingResp?.mensaje
        );
        return;
      }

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

  extraerDepartamento(ciudad: string): string {
    if (!ciudad) return '';
    const partes = ciudad.split('\\');
    return partes.length >= 2 ? partes[1] : '';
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
        if (canScrollY && node.scrollHeight > node.clientHeight) {
          return node; // este es el contenedor que scrollea
        }
        node = node.parentNode || (node.getRootNode() as ShadowRoot);
        continue;
      }

      if (node === document || node === document.documentElement) break;

      node = node.parentNode || null;
    }
    return document;
  }
}
