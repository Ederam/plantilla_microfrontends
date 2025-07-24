/// <reference types="google.maps" />

import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { Loader } from '@googlemaps/js-api-loader';
import { constantesMapa } from 'apps/MF_Mapa/src/constantes/constantesMapa';
import { environment } from 'apps/MF_Mapa/src/enviroments/environment.development';

@Component({
  selector: 'app-mapa',
  standalone: true,
  templateUrl: './Mapa.html',
})
export class Mapa implements AfterViewInit {
  @ViewChild('mapa', { static: false }) mapaEl!: ElementRef;

  ngAfterViewInit(): void {
    const loader = new Loader({
      apiKey: environment.ApiKeyGoogle,
      version: 'weekly',
      libraries: ['maps'],
    });

    loader
      .load()
      .then(() => {
        const map = new google.maps.Map(
          this.mapaEl.nativeElement as HTMLElement,
          {
            center: { lat: 5.5, lng: -74.8 }, // Punto medio para que se vea toda la ruta
            zoom: 7,
            mapId: environment.MapID,
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: false,
          }
        );

        // Dirección
        const directionsService = new google.maps.DirectionsService();
        const directionsRenderer = new google.maps.DirectionsRenderer({
          suppressMarkers: true,
          map,
          polylineOptions: {
            strokeColor: '#6b38b7',
            strokeWeight: 3,
          },
        });

        const origen = { lat: 4.60971, lng: -74.08175 }; // Bogotá
        const destino = { lat: 6.2442, lng: -75.58121 }; // Medellín

        directionsService
          .route({
            origin: origen,
            destination: destino,
            travelMode: google.maps.TravelMode.DRIVING,
          })
          .then((res) => directionsRenderer.setDirections(res))
          .catch((err) => console.error('Error al trazar ruta:', err));

        // Marcador A (Bogotá)
        const markerA = new google.maps.Marker({
          position: origen,
          map,
          icon: {
            url:
              'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`${constantesMapa.SvgPuntoA}`),
            scaledSize: new google.maps.Size(40, 50),
          },
          title: 'Bogotá, Cundinamarca',
        });

        const infoA = new google.maps.InfoWindow({
          content: constantesMapa.HtmlContEtiquetaInfoA,
        });
        infoA.open(map, markerA);

        // Marcador B (Medellín)
        const markerB = new google.maps.Marker({
          position: destino,
          map,          
          icon: {
            url:
              'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`${constantesMapa.SvgPuntoB}`),
            scaledSize: new google.maps.Size(40, 50),
          },
          title: 'Medellín, Antioquia',
        });
        const infoB = new google.maps.InfoWindow({
          content: constantesMapa.HtmlContEtiquetaInfoB,
        });
        infoB.open(map, markerB);

        google.maps.event.addListenerOnce(infoB, 'domready', () => {
          setTimeout(() => {
            const allCloseBtns = document.querySelectorAll('.gm-ui-hover-effect') as NodeListOf<HTMLElement>;
            
            // Normalmente, solo hay uno visible, el último InfoWindow abierto
            allCloseBtns.forEach(btn => {
              btn.style.display = 'none';
            });
          }, 0);
        });


      })
      .catch((err) => {
        console.error('Error cargando Google Maps:', err);
      });
  }
}
