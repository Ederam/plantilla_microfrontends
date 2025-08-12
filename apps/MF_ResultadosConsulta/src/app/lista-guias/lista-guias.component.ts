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

type TrackingResult = { ok: boolean; data?: any; mensaje?: string };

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

  @ViewChildren('guiaCard', { read: ElementRef })
  guiaCards!: QueryList<ElementRef>;

  private bus = inject(MessageBusService);
  private servicio = inject(ConsultarGuiasService);

  async ngOnInit(): Promise<void> {
    this.guidData = await this.bus.request<Resultado>(
      'MF_ResultadoConsulta:ready',
      []
    );

    this.servicio
      .getGuias(this.guidData.GUID)
      .pipe(catchError(() => of(null)))
      .subscribe({
        next: (resp) => {
          if (resp && resp.resultado?.guias) {
            this.guias = resp.resultado.guias.map((g: any) => ({
              numero: g.numeroGuia.toString(),
              estado: g.estadoGuia,
              estadoClass: this.mapearEstadoAGuardilla(g.estadoGuia),
              origen: {
                fecha: this.formatoFecha(g.fechaCreacion),
                ciudad: this.capitalizarPrimeraLetra(g.descripcionCiudadOrigen),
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
            }));

            // Selecciona primera guía y sincroniza tracking
            this.seleccionada = this.guias[0]?.numero ?? '';
            this.seleccionarGuia(
              this.seleccionada,
              this.guias[0]?.estado ?? ''
            );
            this.emitirGuiaTracking(this.seleccionada);
            this.actualizarEstadoDesdeTracking(this.seleccionada);
          } else {
            this.bus.request<RespuestaDto>('MF_Orquestador:irInicio', {});
          }
        },
        error: (err) => console.error('Error cargando guías:', err),
      });
  }

  async emitirGuiaTracking(guia: string) {
    await this.bus.request<RespuestaDto>('MF_TrackingGrafico:guiaConsultar', {
      guia,
    });
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:guardarGuiaGlobal',
      { guia }
    );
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
            : '',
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

  seleccionarGuia(numero: string, estado: string): void {
    this.seleccionada = numero;

    if (estado?.toLowerCase() === 'intento de entrega') {
      this.verPantallaNueva(1, numero);
    } else if (estado?.toLowerCase() === 'reclame en oficina') {
      this.verPantallaNueva(2, numero);
    } else {
      this.cerrarModal();
    }

    this.emitirGuiaTracking(this.seleccionada);
    this.actualizarEstadoDesdeTracking(this.seleccionada);

    // Lleva la seleccionada al tope
    this.guias = [
      this.guias.find((g) => g.numero === numero)!,
      ...this.guias.filter((g) => g.numero !== numero),
    ];

    setTimeout(() => {
      this.cdr.detectChanges();
      const elemento = document.getElementById(`guia-${numero}`);
      elemento?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
      // Verde
      case 'entregada':
        return 'bg-verdeInicial text-verde';

      // Rojo
      case 'anulado':
      case 'anulada':
      case 'entrega fallida':
      case 'devolucion en espera conf':
      case 'devolucion ratificada':
      case 'devolucion regional':
      case 'devolucion regiona':
      case 'fisico faltante':
      case 'nota credito':
      case 'preanulado':
      case 'incautado':
      case 'indemnizacion':
      case 'devuelto a remitente':
        return 'bg-rojoInicial text-rojo';

      // Ámbar
      case 'intento de entrega':
      case '1º intento de entrega':
      case '2º intento de entrega':
      case '3º intento de entrega':
        return 'bg-ambarInicial text-ambar';

      // Azul (default proceso)
      case 'admitida':
      case 'archivada':
      case 'auditoria':
      case 'centro acopio':
      case 'en centro acopio':
      case 'custodia':
      case 'digitalizada':
      case 'disposicion final':
      case 'distribucion':
      case 'distribucion urbana':
      case 'envio trocado':
      case 'ingreso a bodega':
      case 'pend ing custodia':
      case 'reclame en oficina':
      case 'reenvio':
      case 'reparto':
      case 'recertificar':
      case 'telemercadeo':
      case 'transito nacional':
      case 'transito regional':
      case 'transito urbano':
      case 'facturado':
      case 'recibimos tu envio':
        return 'bg-azulInicial text-azulInformativo';

      default:
        return 'bg-gray-200 text-gray-700';
    }
  }
}
