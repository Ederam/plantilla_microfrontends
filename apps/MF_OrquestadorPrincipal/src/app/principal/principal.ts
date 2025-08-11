import { Component, HostListener, OnInit, SimpleChanges } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosOrquestador';
import { EntregaFallida } from '../components/entrega-fallida/entrega-fallida';
import { ReclamoOficina } from '../components/reclamo-oficina/reclamo-oficina';
import { ComprobanteEnvio } from '../components/comprobante-envio/comprobante-envio';
import { DevueltoRemitente } from '../components/devuelto-remitente/devuelto-remitente';

@Component({
  selector: 'mi-org-principal',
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
export class Principal implements OnInit {
  constructor(
    private router: Router,
    private location: Location,
    private route: ActivatedRoute,
    private bus: MessageBusService
  ) {}
  private _selectedTab: string = '';
  mostrarPanel: boolean = true;
  MF_Mostrar: string = '';
  isMobile = false;
  debeMostrarTrackingGrafico = false;
  mostrarTrackingMobile = false;
  mostrarTrackingDesktop = false;

  get selectedTab() {
    return this._selectedTab;
  }
  set selectedTab(v) {
    if (v === this._selectedTab) return;
    this._selectedTab = v;
    this.accionResponsive(v);
  }
  accionResponsive(tab: string) {
    if (tab === 'ver') {
      const params = new URLSearchParams(window.location.search);
      const guidURL = params.get('emp') || '';

      // const objEnviar: { guia: string; guid: string; accion: string } = {
      //   guia: numGuia,
      //   guid: guidURL,
      //   accion: 'Comprobante_Envio',
      // };
      // this.bus.request<RespuestaDto>('MF_OrquestadorPrincipal:accionadorMF', {
      //   accion: 'MF_ValidacionID:validEstGuia',
      //   data: objEnviar,
      // });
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
        {
          relativeTo: this.route,
          skipLocationChange: true,
        }
      )
      .then(async () => {
        await this.location.replaceState(`principal?emp=${guidUrl}`);
      });
    this.activarHandlers(guidUrl || '');
  }
  activarHandlers(guidUrl: string): void {
    //Escucha que el componente este activo y le devuelve el GUID/
    this.bus.handle('MF_ResultadoConsulta:ready', async (payload) => {
      return {
        GUID: guidUrl,
      };
    });

    //redirige al inicio de busqueda guias
    this.bus.handle('MF_Orquestador:irInicio', async (payload) => {
      this.router.navigate(['']);
    });

    this.bus.handle('MF_OrquestadorPrincipal:accionadorMF', async (payload) => {
      const accion = (payload as any).accion.split(':')[0];
      const data = (payload as any).data;
      this.MF_Mostrar = accion; 
        setTimeout(async () => {
          await this.bus.request<RespuestaDto>((payload as any).accion, {
            data,
          });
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
    // Tailwind md breakpoint = 768px
    const width = window.innerWidth;
    this.isMobile = width < 768;
    this.mostrarTrackingMobile = this.isMobile;
    this.mostrarTrackingDesktop = !this.isMobile;
  }

  updateFlags() {
    const width = window.innerWidth;
    this.isMobile = width <= 768;
    this.debeMostrarTrackingGrafico = true;
  }

  mfeSizeMap: Record<string, { width: string; height: string } | undefined> = {
    MF_EvidenciasNovedades: { width: 'w-[48.3vw]', height: 'h-[68.8vh]' },
    MF_GestionCambios: { width: 'w-[48.3vw]', height: 'h-[47.4vh]' },
    Comprobante_Envio: { width: 'w-[48.3vw]', height: 'h-[68.8vh]' },
  };
}
