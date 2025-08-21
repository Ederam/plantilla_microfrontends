import { Component, HostListener, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EntregaFallidaService } from '../../Services/entrega-fallida.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { TrackingService } from 'apps/MF_TrackingGrafico/src/app/services/tracking.service';
import { RouterOutlet } from '@angular/router';
import { RespuestaDto } from '../../modelos/modelosOrquestador';
import { filter } from 'rxjs/operators';
import { EntregaFallidaBusGateway } from '../../Services/entrega-fallida-bus.gateway';

// === Modelos locales ===
interface Destino {
  departamento: string;
  ciudad: string;
  destinatario?: string;
  direccion?: string;
  fecha?: string;
}
interface InfoDestinoSeleccionado {
  guia: string;
  destino: Destino | string;
  requestId?: string;
  __isRequest?: boolean;
}
interface DetalleEntregaFallidaVM {
  guia: string;
  destinoTexto: string;       // "Departamento, Ciudad"
  destino: Destino | null;    // objeto normalizado
  motivo: string;
  fechaIntento: string;
  hora: string;
  evidenciaUrl: string;
  origen: string;
  fechaEstimada: string;
  fechaCreacion: string;
}

@Component({
  selector: 'mi-org-entrega-fallida',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './entrega-fallida.html',
  styleUrl: './entrega-fallida.css',
})
export class EntregaFallida implements OnInit {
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
  private soloFecha = '';
  private soloHora = '';
  private ultimaGuiaProcesada = ''; // evita recargas duplicadas (imagen/motivo)

  isMobile = false;
  mostrarTrackingMobile = false;
  mostrarTrackingDesktop = false;
  mostrarImagenes = false;

  ngOnInit(): void {
    // 1) Orquestador abre la pantalla
    this.bus.handle('EntregaFallida:mostrarEntregaFallida', async (payload: any) => {
      this.guiaRecibida = payload?.data?.guia ?? '';
      const fechaIntento = payload?.data?.fechaIntento || '';
      if (fechaIntento) {
        const { fecha, hora } = this.formatearFechaHora(fechaIntento);
        this.soloFecha = fecha;
        this.soloHora = hora;
      }

      // 👉 Rellena el resto SIN borrar destino si no viene en payload
      this.detalle.guia = this.guiaRecibida;
      this.detalle.motivo = payload?.data?.motivo || this.detalle.motivo;
      this.detalle.origen = payload?.data?.origen || this.detalle.origen;
      this.detalle.fechaCreacion = payload?.data?.fechaCreacion || this.detalle.fechaCreacion;
      this.detalle.fechaEstimada = payload?.data?.fechaEstimada || this.detalle.fechaEstimada;
      this.detalle.fechaIntento = this.soloFecha || this.detalle.fechaIntento;
      this.detalle.hora = this.soloHora || this.detalle.hora;

      // 🚫 No borres destino si payload no lo trae
      const updated = this.trySetDestinoFromAny(payload?.data?.destino);
      if (!updated) {
        // Si no vino destino, pídele al gateway el último
        await this.tryGetLastDestinoAndApply();
      }

      // Cargar datos de la guía (imagen/motivo)
      this.actualizarDatosPorGuia(this.guiaRecibida);
      this.cdr.detectChanges();
      return { ok: true };
    });

    // 2) Gateway: cuando emite destino (BehaviorSubject), aplícalo
    this.gateway.destinoSeleccionado$
      .pipe(filter((x): x is InfoDestinoSeleccionado => !!x))
      .subscribe((info) => {
        this.guiaRecibida = info.guia ?? this.guiaRecibida;
        this.detalle.guia = this.guiaRecibida;

        // 👉 SÓLO actualiza si el valor tiene datos; no borres si viene vacío
        this.trySetDestinoFromAny(info.destino);

        // Actualiza datos (imagen/motivo) si cambia de guía
        this.actualizarDatosPorGuia(this.guiaRecibida);
        this.cdr.detectChanges();
      });

    // 3) Al montar, intenta recuperar el último destino emitido
    this.tryGetLastDestinoAndApply();

    this.checkScreenSize();
    this.updateFlags();
  }

  // ====== Carga de datos por guía (imagen + motivo) ======
  private actualizarDatosPorGuia(guia: string) {
    if (!guia) return;
    if (guia === this.ultimaGuiaProcesada) return;
    this.ultimaGuiaProcesada = guia;

    this.cargarImagen(guia);
    this.obtenerMotivoPrimerIntento();
  }

  private cargarImagen(guia: string) {
    this.entregaFallidaService.getImagen(guia).subscribe({
      next: (blob) => {
        this.imagenBlobUrl = URL.createObjectURL(blob);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error cargando imagen:', err);
        this.imagenBlobUrl = '';
        this.cdr.detectChanges();
      },
    });
  }

  private obtenerMotivoPrimerIntento(): void {
    this.trackingService.obtenerMotivoPrimerIntento(this.guiaRecibida).subscribe({
      next: (response) => {
        if (!response?.operacionExitosa || !response.resultado) return;
        const resultado = response.resultado;

        // Si otros MFs lo requieren:
        this.bus.handle('MF_EntregaFallida:obtenerMotivoPrimerIntento', async () => resultado.idMotivoGuia);

        this.detalle.motivo = resultado.motivoIntento ?? this.detalle.motivo;

        if (!this.detalle.fechaIntento && resultado.fechaIntento) {
          const fechaObj = new Date(resultado.fechaIntento);
          this.detalle.fechaIntento = fechaObj.toLocaleDateString('es-CO');
          this.detalle.hora = fechaObj.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
        }
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al obtener motivo del intento:', err),
    });
  }

  // ====== Utilidades de destino (NO borrar si viene vacío) ======
  private isDestino(v: any): v is Destino {
    return v && typeof v === 'object' && 'departamento' in v && 'ciudad' in v;
  }

  /** Intenta aplicar un valor de destino (objeto o string).
   *  Devuelve true si actualizó, false si lo ignoró por estar vacío. */
  private trySetDestinoFromAny(v: Destino | string | undefined | null): boolean {
    if (!v) return false;

    let nuevo: Destino | null = null;

    if (this.isDestino(v)) {
      const dep = (v.departamento ?? '').trim();
      const ciu = (v.ciudad ?? '').trim();
      if (!dep && !ciu) return false;
      nuevo = { departamento: dep, ciudad: ciu };
    } else if (typeof v === 'string') {
      // Soporta "Departamento, Ciudad" ó "Departamento - Ciudad"
      const partes = v.split(/[-,]/);
      const dep = (partes[0] ?? '').trim();
      const ciu = (partes[1] ?? '').trim();
      if (!dep && !ciu) return false;
      nuevo = { departamento: dep, ciudad: ciu };
    }

    if (!nuevo) return false;

    this.detalle.destino = nuevo;
    this.detalle.destinoTexto = this.formatDestinoText(nuevo);
    return true;
  }

  private async tryGetLastDestinoAndApply() {
    try {
      const res = await this.bus.request<{ ok: boolean; data?: InfoDestinoSeleccionado }>(
        'MF_Orquestador_EntregaFallida:getLastDestino',
        {}
      );
      if (res?.ok && res.data) {
        this.trySetDestinoFromAny(res.data.destino);
        this.cdr.detectChanges();
      }
    } catch {
      // silencioso
    }
  }

  private formatDestinoText(d: Destino | null): string {
    return d ? [d.departamento, d.ciudad].filter(Boolean).join(', ') : '';
  }

  // ====== Fecha/Hora y responsive ======
  private formatearFechaHora(fechaISO: string): { fecha: string; hora: string } {
    const fechaObj = new Date(fechaISO);
    return {
      fecha: fechaObj.toLocaleDateString('es-CO'),
      hora: fechaObj.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
    };
  }

  @HostListener('window:resize', [])
  onResize() { this.checkScreenSize(); this.updateFlags(); }

  private checkScreenSize() {
    const width = window.innerWidth;
    this.isMobile = width < 768;
    this.mostrarTrackingMobile = this.isMobile;
    this.mostrarTrackingDesktop = !this.isMobile;
    if (this.isMobile) this.activarContadorResponsive();
  }
  updateFlags() { this.isMobile = window.innerWidth <= 768; }

  async activarContadorResponsive() {
    const ActivarcontadorObj = { guia: this.guiaRecibida, accionInicioFecha: 'accionInicioFecha', entregado: 'false' };
    await this.bus.request<RespuestaDto>('MF_EvidenciasNovedades:ActivarContadorResponsive', { data: ActivarcontadorObj });
  }

  AbrirPopUp() {
    const urlParams = new URLSearchParams(window.location.search);
    const emp = urlParams.get('emp') ?? '';
    const objEnviar = { guia: '1234567', guid: emp, accion: 'MF_GestionCambios' };
    // ...
  }
}
