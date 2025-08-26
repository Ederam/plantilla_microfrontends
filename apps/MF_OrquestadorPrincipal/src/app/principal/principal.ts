import { Component, HostListener, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosOrquestador';
import { EntregaFallida } from '../components/entrega-fallida/entrega-fallida';
import { ReclamoOficina } from '../components/reclamo-oficina/reclamo-oficina';
import { ComprobanteEnvio } from '../components/comprobante-envio/comprobante-envio';
import { DevueltoRemitente } from '../components/devuelto-remitente/devuelto-remitente';
import { environment } from 'apps/MF_OrquestadorPrincipal/environments/environment';
import { mensajesNovedades } from '../interfaces/mensajes-novedades';

type TabKey =
  | 'guia'
  | 'ver'
  | 'historicos'
  | 'cambios'
  | 'oficina'
  | 'intento'
  | 'devuelto'
  | 'entregaFallida';

type TrackingResult = { ok: boolean; data?: any; mensaje?: string };

interface Tab {
  key: TabKey;
  label: string;
}

@Component({
  selector: 'mi-org-principal',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    EntregaFallida,
    ReclamoOficina,
    ComprobanteEnvio,
    DevueltoRemitente,
  ],
  templateUrl: './principal.html',
  styleUrl: './principal.css',
})
export class Principal implements OnInit, AfterViewInit {
  constructor(
    private router: Router,
    private location: Location,
    private route: ActivatedRoute,
    private bus: MessageBusService
  ) {}

  private _selectedTab: TabKey = 'guia';
  mostrarPanel = true;
  MF_Mostrar = '';
  isMobile = false;
  guiaGlobal = '';
  estadoTracking = '';
  mensajes: mensajesNovedades[] = [];
  fechaEstimadaEntrega: Map<boolean, string | null> = new Map();
  estadoGlobal = '';
  cantGuiasGlobal: number = 0;
  fechaIntento: string = '';

  tabs: Tab[] = [
    { key: 'guia', label: 'Guía' },
    { key: 'ver', label: 'Ver' },
    { key: 'historicos', label: 'Históricos' },
    //{ key: 'cambios', label: 'Cambios' },
    { key: 'oficina', label: 'Entrega en Oficina' },
    { key: 'intento', label: 'Intentos de Entrega' },
    { key: 'devuelto', label: 'Devuelto al Remitente' },
  ];
  tabsMostrar: Tab[] = [];

  get selectedTab(): TabKey {
    return this._selectedTab;
  }
  set selectedTab(v: TabKey) {
    if (v === this._selectedTab) return;
    this._selectedTab = v;
    this.accionResponsive(v);
  }

  async accionResponsive(tab: TabKey) {
    if (tab === 'ver') {
      const params = new URLSearchParams(window.location.search);
      const guidURL = params.get('emp') || '';
      const objEnviar = {
        guia: this.guiaGlobal,
        guid: guidURL,
        accion: 'Comprobante_Envio',
      };
      await this.bus.request<RespuestaDto>(
        'MF_OrquestadorPrincipal:accionadorMF',
        { accion: 'MF_ValidacionID:validEstGuia', data: objEnviar }
      );
    } else if (tab === 'historicos') {
      await this.bus.request<RespuestaDto>(
        'MF_OrquestadorPrincipal:accionadorMF',
        {
          accion: 'MF_HistorialDetallado:BuscarHistorial',
          data: { guia: this.guiaGlobal },
        }
      );
    } else if (tab === 'oficina') {
      const objEnviar = { guia: this.guiaGlobal };
      await this.bus.request<RespuestaDto>(
        'MF_OrquestadorPrincipal:accionadorMF',
        {
          accion: 'Reclamo-Oficina:validEstGuia',
          data: objEnviar,
        }
      );
    } else if (tab === 'devuelto') {
      const objEnviar = { guia: this.guiaGlobal };
      await this.bus.request<RespuestaDto>(
        'MF_OrquestadorPrincipal:accionadorMF',
        {
          accion: 'Devuelto-Remitente:obtenerGuia',
          data: objEnviar,
        }
      );
    }else if (tab === 'intento') {
      setTimeout(async () => {
        await this.bus
          .request<RespuestaDto>('EntregaFallida:mostrarEntregaFallida', {
            data: {
              guia: this.guiaGlobal,
              fechaIntento: this.fechaIntento,
            },
          })
          .catch((error) => {
            console.error(error);
          });
      }, 0);
    } else if (tab === 'cambios') {
      const guid = new URLSearchParams(window.location.search).get('emp') || '';
      const objEnviar = { guia: this.guiaGlobal, guid };
      await this.bus.request<RespuestaDto>(
        'MF_ResultadosConsulta:mostrarDatosPosValidacion',
        {
          accion: 'MF_GestionCambios',
          data: objEnviar,
        }
      );
    }
  }
  // async accionResponsive(tab: TabKey) {
  //   const guid = new URLSearchParams(window.location.search).get('emp') || '';

  //   const acciones: Record<string, { busEvent: string; accion: string, data: any }> = {
  //     ver: {
  //       busEvent: 'MF_ResultadosConsulta:mostrarDatosPosValidacion',
  //       accion: 'Comprobante_Envio',
  //       data: {
  //         guia: this.guiaGlobal,
  //         guid,
  //       },
  //     },
  //     cambios: {
  //       busEvent: 'MF_ResultadosConsulta:mostrarDatosPosValidacion',
  //       accion: 'MF_GestionCambios',
  //       data: {
  //         guia: this.guiaGlobal,
  //         guid,
  //       },
  //     },
  //     historicos: {
  //       busEvent: 'MF_OrquestadorPrincipal:accionadorMF',
  //       accion: 'MF_HistorialDetallado:BuscarHistorial',
  //       data: {
  //         guia: this.guiaGlobal,
  //       },
  //     },
  //     EntregaOficina: {
  //       busEvent: 'MF_OrquestadorPrincipal:accionadorMF',
  //       accion: 'Reclamo-Oficina:validEstGuia',
  //       data: {
  //         guia: this.guiaGlobal,
  //       },
  //     },
  //     IntentosEntrega: {
  //       busEvent: 'EntregaFallida:mostrarEntregaFallida',
  //       accion: '',
  //       data: {
  //         guia: this.guiaGlobal,
  //         fechaIntento: this.fechaIntento,
  //       },
  //     },
  //     DevueltoRemitente: {
  //       busEvent: 'Devuelto-Remitente:obtenerGuia',
  //       accion: '',
  //       data: {
  //         guia: this.guiaGlobal,
  //       },
  //     }
  //   };

  //   const accion = acciones[tab];
  //   console.log("accion: ", accion);
  //   if (accion) {
  //     setTimeout(async () => {
  //     await this.bus.request<RespuestaDto>(accion.busEvent, {
  //       data: accion.data,
  //     });
  //   }, 100);
  //   }
  // }

  ngOnInit() {
    this.checkScreenSize();
    const guidUrl = this.route.snapshot.queryParamMap.get('emp');

    this.router
      .navigate(
        [
          {
            outlets: {
              MF_Mapa: ['MF_Mapa'],
              MF_EvidenciasNovedades: ['MF_EvidenciasNovedades'],
              MF_TrackingGrafico: ['MF_TrackingGrafico'],
              MF_ResultadosConsulta: ['MF_ResultadosConsulta'],
              MF_HistorialDetallado: ['MF_HistorialDetallado'],
              MF_ValidacionID: ['MF_ValidacionID'],
              buscar_guias: ['buscar_guias'],
              MF_GestionCambios: ['MF_GestionCambios'],
            },
          },
        ],
        { relativeTo: this.route, skipLocationChange: true }
      )
      .then(async () => {
        await this.location.replaceState(`principal?emp=${guidUrl}`);
      });

    this.activarHandlers(guidUrl || '');
  }

  validarEsPreenvio(esPreenvio: boolean, fechaEstimadaEntrega: string | null) {
    if (!esPreenvio) {
      this.fechaEstimadaEntrega = new Map();

      this.mensajes = [];
      return;
    }
    this.fechaEstimadaEntrega.set(esPreenvio, fechaEstimadaEntrega);
    if (
      fechaEstimadaEntrega != null &&
      new Date(fechaEstimadaEntrega).getHours() >
        environment.preguia.preGuiaValidacionHora
    ) {
      this.mensajes = [];
      this.mensajes.push(
        {
          mensaje: environment.preguia.preGuiaMensajeInicial,
          fechaEntrega: null,
        },
        {
          mensaje: environment.preguia.preGuiaMensajeFecha,
          fechaEntrega: fechaEstimadaEntrega,
        }
      );
      return;
    }

    this.mensajes.push({
      mensaje: environment.preguia.preGuiaMensajeInicial,
      fechaEntrega: null,
    });
  }

  activarHandlers(guidUrl: string): void {
    this.bus.handle('MF_ResultadoConsulta:ready', async () => ({
      GUID: guidUrl,
    }));

    this.bus.handle(
      'MF_OrquestadorPrincipal:guardarGuiaGlobal',
      async (payload) => {
        this.guiaGlobal =
          (payload as any).guia == undefined
            ? this.guiaGlobal
            : (payload as any).guia;
        this.estadoGlobal =
          (payload as any).estado == undefined
            ? this.estadoGlobal
            : (payload as any).estado.toLocaleLowerCase();
        this.cantGuiasGlobal =
          (payload as any).cantidadGuias == undefined
            ? this.cantGuiasGlobal
            : (payload as any).cantidadGuias;
        this.fechaIntento = (payload as any).fechaIntento;
        this.validarEsPreenvio(
          (payload as any).esPreenvio,
          (payload as any).fechaEstimadaEntrega
        );
        this.validarPestaniasResponsive(this.estadoGlobal);
        await this.obtenerEstadoDesdeTracking();
        return { ok: true };
      }
    );

    this.bus.handle('MF_Orquestador:irInicio', async () => {
      this.router.navigate(['']);
    });

    this.bus.handle('MF_OrquestadorPrincipal:accionadorMF', async (payload) => {
      this.validarMostrarPreenvio();
      const accion = (payload as any).accion.split(':')[0];
      const data = (payload as any).data;
      this.MF_Mostrar = accion;

      if (accion == '') {
        this.selectedTab = 'guia';
      }
      setTimeout(async () => {
        await this.bus.request<RespuestaDto>((payload as any).accion, { data });
      }, 0);
    });

    // 👉 ADD: endpoint para que otros MFs (p.ej. Gestión Cambios) lean el estado actual
    this.bus.handle('TrackingTimeLine:EmitirEstadoGuia', async () => {
      return this.estadoTracking || '';
    });
  }

  validarMostrarPreenvio() {
    if (this.mensajes.length === 0) {
      const [firstKey, firstValue] = this.fechaEstimadaEntrega.entries().next()
        .value ?? [false, null];
      this.validarEsPreenvio(firstKey, firstValue);
      return;
    }
    this.mensajes = [];
  }

  validarPestaniasResponsive(estado: string): void {  
    this.tabsMostrar = [];      
    const estadosConstantes = ['guia', 'ver', 'historicos'];
    estadosConstantes.push(`${estado}`);
    
    this.tabs.forEach((valor) => {            
      if (estadosConstantes.some((e) =>  e.includes(valor.key))) {
        this.tabsMostrar.push({key:valor.key, label: valor.label})
      }      
    });   
  }
  colapsarPanel() {
    this.mostrarPanel = !this.mostrarPanel;
  }

  ngAfterViewInit() {
    this.updateFlags();
  }

  @HostListener('window:resize', [])
  onResize() {
    this.checkScreenSize();
    this.updateFlags();
  }

  private checkScreenSize() {
    this.isMobile = window.innerWidth < 768;
  }

  updateFlags() {
    this.isMobile = window.innerWidth <= 768;
  }

  mfeSizeMap: Record<string, { width: string; height: string } | undefined> = {
    MF_EvidenciasNovedades: { width: 'w-[48.3vw]', height: 'h-[68.8vh]' },
    MF_GestionCambios: { width: 'w-[57.3vw]', height: 'h-auto' },
    Comprobante_Envio: { width: 'w-[48.3vw]', height: 'h-[68.8vh]' },
  };

  // 👉 ADD: método auxiliar para consultar el estado al MF_TrackingGrafico y cachearlo
  private async obtenerEstadoDesdeTracking(): Promise<void> {
    try {
      if (!this.guiaGlobal) return;

      const resp = await this.bus.request<TrackingResult>(
        'MF_TrackingGrafico:getEstadoGuia',
        { numeroGuia: String(this.guiaGlobal) }
      );

      if (resp?.ok && resp.data) {
        // Ajusta este path si tu TrackingResponse es diferente
        const estado =
          resp.data?.estadoActual?.nombre ?? resp.data?.estado ?? '';
        this.estadoTracking = estado;
      } else {
        console.warn('[Principal] Tracking no disponible:', resp?.mensaje);
        this.estadoTracking = '';
      }
    } catch (e) {
      console.error('[Principal] Error consultando tracking:', e);
      this.estadoTracking = '';
    }
  }
}
