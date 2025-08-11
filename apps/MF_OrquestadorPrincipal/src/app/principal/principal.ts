import { Component, HostListener, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosOrquestador';
import { EntregaFallida } from '../components/entrega-fallida/entrega-fallida';
import { ReclamoOficina } from '../components/reclamo-oficina/reclamo-oficina';
import { ComprobanteEnvio } from '../components/comprobante-envio/comprobante-envio';
import { DevueltoRemitente } from '../components/devuelto-remitente/devuelto-remitente';

type TabKey =
  | 'guia'
  | 'ver'
  | 'historicos'
  | 'cambios'
  | 'EntregaOficina'
  | 'IntentosEntrega'
  | 'DevueltoRemitente'
  | 'EntregaFallida';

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

  tabs: Tab[] = [
    { key: 'guia', label: 'Guía' },
    { key: 'ver', label: 'Ver' },
    { key: 'historicos', label: 'Históricos' },
    { key: 'cambios', label: 'Cambios' },
    { key: 'EntregaOficina', label: 'Entrega en Oficina' },
    { key: 'IntentosEntrega', label: 'Intentos de Entrega' },
    { key: 'DevueltoRemitente', label: 'Devuelto al Remitente' },
    { key: 'EntregaFallida', label: 'Entrega Fallida' },
  ];

  get selectedTab(): TabKey {
    return this._selectedTab;
  }
  set selectedTab(v: TabKey) {
    console.log(v);
    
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
    }
  }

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

  activarHandlers(guidUrl: string): void {
    this.bus.handle('MF_ResultadoConsulta:ready', async () => ({
      GUID: guidUrl,
    }));

    this.bus.handle(
      'MF_OrquestadorPrincipal:guardarGuiaGlobal',
      async (payload) => {
        this.guiaGlobal = (payload as any).guia;
      }
    );

    this.bus.handle('MF_Orquestador:irInicio', async () => {
      this.router.navigate(['']);
    });

    this.bus.handle('MF_OrquestadorPrincipal:accionadorMF', async (payload) => {
      const accion = (payload as any).accion.split(':')[0];
      const data = (payload as any).data;
      this.MF_Mostrar = accion;
      setTimeout(async () => {
        await this.bus.request<RespuestaDto>((payload as any).accion, { data });
      }, 0);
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
}
