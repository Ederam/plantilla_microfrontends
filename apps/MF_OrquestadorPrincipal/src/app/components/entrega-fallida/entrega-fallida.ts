import {
  ChangeDetectorRef,
  Component,
  HostListener,
  inject,
  NgZone,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { EntregaFallidaService } from '../../Services/entrega-fallida.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from 'apps/MF_TrackingGrafico/src/app/services/tracking.service';
import { RouterOutlet } from '@angular/router';
import { RespuestaDto } from '../../modelos/modelosOrquestador';

@Component({
  selector: 'mi-org-entrega-fallida',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './entrega-fallida.html',
  styleUrl: './entrega-fallida.css',
})
export class EntregaFallida implements OnInit {
  private entregaFallidaService = inject(EntregaFallidaService);
  private trackingService = inject(TrackingService);
  private zone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);
  private bus = inject(MessageBusService);

  detalle = {
    guia: '',
    destino: '',
    motivo: '',
    fechaIntento: '',
    hora: '',
    evidenciaUrl: '',
    origen: '',
    fechaEstimada: '',
    fechaCreacion: '',
  };

  imagenBlobUrl = '';
  private guiaRecibida = '';
  private fechaIntento = '';
  private soloFecha = '';
  private soloHora = '';
  isMobile = false;
  mostrarTrackingMobile = false;
  mostrarTrackingDesktop = false;
  mostrarImagenes = false;
  destinoGuia = '';

  ngOnInit(): void {
    console.log('[EntregaFallida] ngOnInit');

    // 1) PUSH: recibir destino de la card (sin pisar si ya llegó)
    this.bus.handle(
      'MF_ResultadosConsulta:enviarDestino',
      async (payload: any) => {
        console.log('[EntregaFallida] handler/enviarDestino payload:', payload);
        const destino = payload?.destinoGuia ?? '';
        this.zone.run(() => {
          if (!this.detalle.destino && destino) {
            this.destinoGuia = destino;
            this.detalle.destino = destino;
            this.cdr.detectChanges();
          }
        });
        const ack: RespuestaDto = {
          operacionExitosa: true,
          resultado: null as any,
          mensaje: '',
          errores: [],
        };
        return ack;
      }
    );
    console.log(
      '[EntregaFallida] handler registrado: MF_ResultadosConsulta:enviarDestino'
    );

    // 2) PULL: pedir destino cuando el componente está listo
    this.solicitarDestinoAlResultados();

    // 3) Mostrar pantalla con datos del intento (no pisar destino)
    this.bus.handle(
      'EntregaFallida:mostrarEntregaFallida',
      async (payload: any) => {
        this.guiaRecibida = payload.data.guia;
        this.fechaIntento = payload.data.fechaIntento || '';

        if (this.fechaIntento) {
          const { fecha, hora } = this.formatearFechaHora(this.fechaIntento);
          this.soloFecha = fecha;
          this.soloHora = hora;
        }

        if (this.guiaRecibida) {
          this.detalle = {
            guia: this.guiaRecibida,
            motivo: payload.data.motivo || this.detalle.motivo,
            destino: this.detalle.destino || payload.data.destino || '',
            origen: payload.data.origen || '',
            fechaCreacion: payload.data.fechaCreacion || '',
            fechaEstimada: payload.data.fechaEstimada || '',
            fechaIntento: this.soloFecha,
            hora: this.soloHora,
            evidenciaUrl: '',
          };

          // Cargar imagen evidencia
          this.entregaFallidaService.getImagen(this.guiaRecibida).subscribe({
            next: (blob) => (this.imagenBlobUrl = URL.createObjectURL(blob)),
            error: (err) => console.error('Error cargando imagen:', err),
          });

          // Completar motivo/fecha desde tracking (sin pisar destino)
          this.obtenerMotivoPrimerIntento();
        }
      }
    );

    // Opcional: inicializa flags responsivos
    this.checkScreenSize();
    this.updateFlags();
  }

  private async solicitarDestinoAlResultados() {
    try {
      console.log('[EntregaFallida] solicitando destino a Resultados...');
      const resp = await this.bus.request<any>(
        'MF_ResultadosConsulta:solicitarDestino',
        {}
      );
      const destino = resp?.destinoGuia ?? '';
      if (destino && !this.detalle.destino) {
        this.destinoGuia = destino;
        this.detalle.destino = destino;
        this.cdr.detectChanges();
        console.log('[EntregaFallida] destino por solicitud:', destino);
      } else {
        console.warn('[EntregaFallida] solicitarDestino vacío o ya seteado');
      }
    } catch (e) {
      console.error('[EntregaFallida] error solicitando destino:', e);
    }
  }

  /**
   * Obtiene el motivo del primer intento de entrega (NO pisa destino si ya llegó desde la card)
   */
  private obtenerMotivoPrimerIntento(): void {
    this.trackingService
      .obtenerMotivoPrimerIntento(this.guiaRecibida)
      .subscribe({
        next: (response) => {
          if (!response.operacionExitosa || !response.resultado) return;
          const r = response.resultado;

          // Actualiza motivo; NO tocar destino si ya existe de la card
          this.detalle.motivo = r.motivoIntento ?? this.detalle.motivo;

          // Solo si no hay fechaIntento/hora, completa desde tracking
          if (!this.detalle.fechaIntento && r.fechaIntento) {
            const f = new Date(r.fechaIntento);
            this.detalle.fechaIntento = f.toLocaleDateString('es-CO');
            this.detalle.hora = f.toLocaleTimeString('es-CO', {
              hour: '2-digit',
              minute: '2-digit',
            });
          }

          this.cdr.detectChanges();
        },
        error: (err) =>
          console.error('Error al obtener motivo del intento:', err),
      });
  }

  private formatearFechaHora(fechaISO: string): {
    fecha: string;
    hora: string;
  } {
    const fechaObj = new Date(fechaISO);
    return {
      fecha: fechaObj.toLocaleDateString('es-CO'),
      hora: fechaObj.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  }

  @HostListener('window:resize', [])
  onResize() {
    this.checkScreenSize();
    this.updateFlags();
  }

  private checkScreenSize() {
    const width = window.innerWidth;
    this.isMobile = width < 768;
    this.mostrarTrackingMobile = this.isMobile;
    this.mostrarTrackingDesktop = !this.isMobile;
    if (this.isMobile) this.activarContadorResponsive();
  }

  updateFlags() {
    const width = window.innerWidth;
    this.isMobile = width <= 768;
  }

  async activarContadorResponsive() {
    const ActivarcontadorObj: {
      guia: string;
      accionInicioFecha: string | undefined;
      entregado: string;
      activar: boolean;
      fecha: string;
    } = {
      guia: this.guiaRecibida,
      accionInicioFecha: 'accionInicioFecha',
      entregado: 'false',
      activar: true,
      fecha: this.detalle.fechaIntento,
    };
    console.log('activar contador entrega fallida', ActivarcontadorObj);
    await this.bus.request<RespuestaDto>(
      'MF_EvidenciasNovedades:ActivarContadorResponsive',
      { data: ActivarcontadorObj }
    );
  }

  AbrirPopUp() {
    const urlParams = new URLSearchParams(window.location.search);
    const emp = urlParams.get('emp') ?? '';
    const objEnviar: { guia: string; guid: string; accion: string } = {
      guia: '1234567',
      guid: emp,
      accion: 'MF_GestionCambios',
    };
  }
}
