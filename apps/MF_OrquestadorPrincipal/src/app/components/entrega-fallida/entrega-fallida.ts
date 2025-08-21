import { Component, HostListener, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EntregaFallidaService } from '../../Services/entrega-fallida.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from 'apps/MF_TrackingGrafico/src/app/services/tracking.service';
import { RouterOutlet } from '@angular/router';
import { RespuestaDto } from '../../modelos/modelosOrquestador';
//import { EntregaFallidaBusGateway } from '../../Services/entrega-fallida-bus.gateway';
import { Logger } from 'html2canvas/dist/types/core/logger';
import { ChangeDetectorRef } from '@angular/core';
import { distinctUntilChanged, filter } from 'rxjs/operators';
import { EntregaFallidaBusGateway } from '../../Services/entrega-fallida-bus.gateway';


//#region Modelos locales (VM y tipos auxiliares)
// Objeto real que esperamos para "destino"
interface Destino {
  departamento: string;
  ciudad: string;
  destinatario?: string | undefined;
  direccion?: string | undefined;
  fecha?: string | undefined;
}

// Payload que puede emitir el gateway (a veces viene como objeto, a veces como string)
interface InfoDestinoSeleccionado {
  guia: string;
  destino: Destino | string;
  requestId?: string;
  __isRequest?: boolean;
}

// ViewModel para la vista (lo que pintas en HTML)
interface DetalleEntregaFallidaVM {
  guia: string;
  // Texto listo para mostrar: "Choco, Quibdo"
  destinoTexto: string;
  // Objeto destino normalizado (si se requiere en otras partes)
  destino: Destino | null;
  motivo: string;
  fechaIntento: string;
  hora: string;
  evidenciaUrl: string;
  origen: string;
  fechaEstimada: string;
  fechaCreacion: string;
}
//#endregion

@Component({
  selector: 'mi-org-entrega-fallida',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './entrega-fallida.html',
  styleUrl: './entrega-fallida.css',
})
export class EntregaFallida implements OnInit {
  //constructor(private gateway: EntregaFallidaBusGateway) {}
  constructor(private gateway: EntregaFallidaBusGateway, private cdr: ChangeDetectorRef) {}


  private entregaFallidaService = inject(EntregaFallidaService);
  private trackingService = inject(TrackingService);
  private bus = inject(MessageBusService);

  detalle: DetalleEntregaFallidaVM = {
    guia: '',
    destinoTexto: '',
    destino: null,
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

  ngOnInit(): void {
    // Evento del orquestador para abrir "Entrega Fallida"
    this.bus.handle(
      'EntregaFallida:mostrarEntregaFallida',
      async (payload: any) => {
        this.guiaRecibida = payload.data.guia;
        this.fechaIntento = payload.data.fechaIntento || '';

        // Ajustar fecha/hora si viene ISO
        if (this.fechaIntento) {
          const { fecha, hora } = this.formatearFechaHora(this.fechaIntento);
          this.soloFecha = fecha;
          this.soloHora = hora;
        }

        if (this.guiaRecibida) {
          // Normaliza destino (puede llegar como string u objeto)
          const destinoNorm = this.toDestino(payload.data.destino);
          const destinoTxt = this.formatDestinoText(destinoNorm);

          this.detalle = {
            guia: this.guiaRecibida,
            motivo: payload.data.motivo || '',
            destinoTexto: destinoTxt,
            destino: destinoNorm,
            origen: payload.data.origen || '',
            fechaCreacion: payload.data.fechaCreacion || '',
            fechaEstimada: payload.data.fechaEstimada || '',
            fechaIntento: this.soloFecha,
            hora: this.soloHora,
            evidenciaUrl: '',
          };

          // Cargar la imagen
          this.entregaFallidaService.getImagen(this.guiaRecibida).subscribe({
            next: (blob) => (this.imagenBlobUrl = URL.createObjectURL(blob)),
            error: (err) => console.error('Error cargando imagen:', err),
          });

          // Complementar con motivo/fecha del MF_TrackingGrafico
          this.obtenerMotivoPrimerIntento();
        }
      }
    );

     // 👇 MUY IMPORTANTE: usar BehaviorSubject (+ distinct) garantiza que al volver re-pinte
    this.gateway.destinoSeleccionado$
      .pipe(
        filter((x): x is InfoDestinoSeleccionado => !!x),
        distinctUntilChanged((a, b) => a.guia === b.guia && JSON.stringify(a.destino) === JSON.stringify(b.destino))
      )
      .subscribe((info) => {
        this.guiaRecibida = info.guia ?? this.guiaRecibida;
        this.detalle.guia = this.guiaRecibida;

        const destinoNorm = this.toDestino(info.destino);
        this.detalle.destino = destinoNorm;
        this.detalle.destinoTexto = this.formatDestinoText(destinoNorm);

        this.cdr.detectChanges(); // por si el componente se montó después del evento
      });

    // Ajustes responsive iniciales
    this.checkScreenSize();
    this.updateFlags();
    console.log('INICIO DE ONINIT  this.detalle.destino', this.detalle.destino);
    console.log('INICIO DE ONINIT  this.detalle.destinoTexto', this.detalle.destinoTexto);
     

    console.log('FIN DE ONINIT  [EntregaFallida] Componente inicializado, handlers registrados');
    
  }

  @HostListener('window:resize', [])
  onResize() {
    this.checkScreenSize();
    this.updateFlags();
  }

  /**
   * Obtiene el motivo del primer intento desde Tracking
   */
  private obtenerMotivoPrimerIntento(): void {
    this.trackingService
      .obtenerMotivoPrimerIntento(this.guiaRecibida)
      .subscribe({
        next: (response) => {
          if (!response?.operacionExitosa || !response.resultado) return;

          const resultado = response.resultado;

          // Publica motivo en el bus (si otros MFs lo requieren)
          this.bus.handle(
            'MF_EntregaFallida:obtenerMotivoPrimerIntento',
            async () => {
              const motivo = resultado.idMotivoGuia;
              return motivo;
            }
          );

          // Completa el VM
          this.detalle.motivo = resultado.motivoIntento ?? this.detalle.motivo;

          // Si viene fechaIntento y aún no la teníamos, formatear
          if (!this.detalle.fechaIntento && resultado.fechaIntento) {
            const fechaObj = new Date(resultado.fechaIntento);
            this.detalle.fechaIntento = fechaObj.toLocaleDateString('es-CO');
            this.detalle.hora = fechaObj.toLocaleTimeString('es-CO', {
              hour: '2-digit',
              minute: '2-digit',
            });
          }

          // Si el servicio te trae "ciudadDestino" como texto y quieres usarlo:
          // const destinoDesdeTracking = this.toDestino(resultado.ciudadDestino);
          // if (destinoDesdeTracking && !this.detalle.destino) {
          //   this.detalle.destino = destinoDesdeTracking;
          //   this.detalle.destinoTexto = this.formatDestinoText(destinoDesdeTracking);
          // }
        },
        error: (err) =>
          console.error('Error al obtener motivo del intento:', err),
      });
  }

  private extraerNombreArchivo(url: string): string {
    return url.split('/').pop() ?? '';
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

  private checkScreenSize() {
    // Tailwind md breakpoint = 768px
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

  AbrirPopUp() {
    const urlParams = new URLSearchParams(window.location.search);
    const emp = urlParams.get('emp') ?? '';
    const objEnviar: { guia: string; guid: string; accion: string } = {
      guia: '1234567',
      guid: emp,
      accion: 'MF_GestionCambios',
    };
    // Lógica que necesites con objEnviar...
  }

  async activarContadorResponsive() {
    const ActivarcontadorObj: {
      guia: string;
      accionInicioFecha: string | undefined;
      entregado: string;
    } = {
      guia: this.guiaRecibida,
      accionInicioFecha: 'accionInicioFecha',
      entregado: 'false',
    };
    await this.bus.request<RespuestaDto>(
      'MF_EvidenciasNovedades:ActivarContadorResponsive',
      {
        data: ActivarcontadorObj,
      }
    );
  }

  //#region Normalización de destino (core del fix)
  // Type guard: verifica si el valor tiene forma de Destino
  private isDestino(v: any): v is Destino {
    return v && typeof v === 'object' && 'departamento' in v && 'ciudad' in v;
  }

  // Si llega string lo intentamos parsear "Depto - Ciudad" / "Depto, Ciudad"
  private toDestino(v: Destino | string | undefined | null): Destino | null {
    if (!v) return null;
    if (this.isDestino(v)) return v;

    if (typeof v === 'string') {
      // Acepta separadores "-" o ","
      const partes = v.split(/[-,]/);
      const departamento = partes[0]?.trim() ?? '';
      const ciudad = partes[1]?.trim() ?? '';
      if (departamento || ciudad) {
        return { departamento, ciudad };
      }
    }
    return null;
  }

  private formatDestinoText(d: Destino | null): string {
    return d ? [d.departamento, d.ciudad].filter(Boolean).join(', ') : '';
  }
  //#endregion
}
