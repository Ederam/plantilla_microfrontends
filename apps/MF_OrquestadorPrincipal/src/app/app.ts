import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {CommonModule, Location} from '@angular/common';
import { Alertas } from './components/alertas';

@Component({
  imports: [RouterModule, Alertas,CommonModule],
  selector: 'miOrg-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App  implements OnInit {
  constructor(private router: Router, private location: Location) {}
  ngOnInit() {
    console.log('entro al app');
    this.router
      .navigate(
        [{ outlets: { MF_BusquedaGuias: ['MF_BusquedaGuias'],
            MF_Mapa: ['MF_Mapa'],
            MF_EvidenciasNovedades:['MF_EvidenciasNovedades'],
            MF_TrackingGrafico:['MF_TrackingGrafico']
        } }],
        { skipLocationChange: true }
      )
      .then(() => this.location.replaceState('/'));
  }
}
