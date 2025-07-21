import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { MessageBusService } from '@sigue-tu-envio/event-bus';


@Component({
  selector: 'mi-org-principal',
  imports: [CommonModule, RouterOutlet],
  templateUrl: './principal.html',
  styleUrl: './principal.css',
})
export class Principal implements OnInit {

  constructor(private router: Router, private location: Location, private route: ActivatedRoute,private bus: MessageBusService) { }
  mostrarPanel:boolean = true;
  esPreenvio:boolean = false;
  esHistorico:boolean = true;

  ngOnInit() {
    const guidUrl = this.route.snapshot.queryParamMap.get('emp');
    this.router
      .navigate(
        [{
          outlets: {
            MF_Mapa: ['MF_Mapa'],
            MF_EvidenciasNovedades:['MF_EvidenciasNovedades'],
            MF_TrackingGrafico:['MF_TrackingGrafico'],
            MF_ResultadosConsulta:['MF_ResultadosConsulta'],
            MF_HistorialDetallado:['MF_HistorialDetallado']
          }
        }],
        {
          relativeTo: this.route,
          skipLocationChange: true
        }
      )
      .then(async () => {
          await this.location.replaceState(`principal?emp=${guidUrl}`);
      });

      this.bus.handle('MF_ResultadoConsulta:ready', async (payload) => {
      return {
        GUID: guidUrl,
      };

    });
  }

  colapsarPanel(){
    this.mostrarPanel = !this.mostrarPanel;
  }
}


