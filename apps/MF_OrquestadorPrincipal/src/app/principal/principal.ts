import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'mi-org-principal',
  imports: [CommonModule, RouterOutlet],
  templateUrl: './principal.html',
  styleUrl: './principal.css',
})
export class Principal implements OnInit {

  constructor(private router: Router, private location: Location, private route: ActivatedRoute) { }
  mostrarPanel:boolean = false;

  ngOnInit() {
    this.router
      .navigate(
        [{
          outlets: {
            MF_Mapa: ['MF_Mapa'],
            MF_EvidenciasNovedades:['MF_EvidenciasNovedades'],
            MF_TrackingGrafico:['MF_TrackingGrafico'],
            MF_ResultadosConsulta:['MF_ResultadosConsulta']
          }
        }],
        {
          relativeTo: this.route,
          skipLocationChange: true
        }
      )
      .then(() => this.location.replaceState('principal'));
  }

  colapsarPanel(){
    this.mostrarPanel = !this.mostrarPanel;
  }
}


