import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {Location} from '@angular/common';
import { Alertas } from './components/alertas';

@Component({
  imports: [RouterModule, Alertas],
  selector: 'miOrg-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App  implements OnInit {
  constructor(private router: Router, private location: Location) {}
  ngOnInit() {
    console.log('entro al app');
    /*this.router
      .navigate(
        [{ outlets: { MF_BusquedaGuias: ['MF_BusquedaGuias'], MF_EvidenciasNovedades: ['MF_EvidenciasNovedades'] } }],
        { skipLocationChange: true }
      )
      .then(() => this.location.replaceState('/'));*/
  }
}
