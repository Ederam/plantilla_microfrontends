import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'mi-org-busqueda-guias',
  imports: [CommonModule,RouterOutlet],
  templateUrl: './busquedaGuias.html',
  styleUrl: './busquedaGuias.css',
})
export class BusquedaGuias implements OnInit{
   constructor(private router: Router, private location: Location, private route: ActivatedRoute) {}
  ngOnInit() {
    console.log('entro al app');
    this.router
      .navigate(
        [{ outlets: { MF_BusquedaGuias: ['MF_BusquedaGuias']} }],
        { relativeTo: this.route,skipLocationChange: true }
      )
      .then(() => this.location.replaceState(''));
  }
}
