/// <reference types="google.maps" />

import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { Loader } from '@googlemaps/js-api-loader';
import { constantesMapa } from 'apps/MF_Mapa/src/constantes/constantesMapa';
import { environment } from 'apps/MF_Mapa/src/enviroments/environment.development';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

@Component({
  selector: 'app-mapa',
  standalone: true,
  templateUrl: './Mapa.html',
})
export class Mapa implements AfterViewInit, OnInit {
  @ViewChild('mapa', { static: false }) mapaEl!: ElementRef;
  private bus = inject(MessageBusService);
  mensajeNovedad = '';

  ngOnInit(): void {
        this.bus.handle('MF_Mapa:RecibirNovedad', async (payload) => {
      this.mensajeNovedad = (payload as any).mensaje;
      console.log('this.mensajeNovedad', this.mensajeNovedad);
    });
  }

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
          suppressPolylines: false,
          map,
          polylineOptions: {
            strokeColor: '#6b38b7',
            strokeWeight: 3,
          },
        });

        const origen = { lat: 4.60971, lng: -74.08175 }; // Bogotá
        const destino = { lat: 6.2442, lng: -75.58121 }; // Medellín
        const novedad = { lat: 5.877, lng: -74.9 };

        directionsService
          .route({
            origin: origen,
            destination: destino,
            travelMode: google.maps.TravelMode.DRIVING,
          })
          .then((res) => {
            directionsRenderer.setDirections(res);

            // Obtener la ruta general
            const route = res.routes[0];
            const path = route.overview_path;

            // Calcular el punto medio
            if (path.length > 0) {
              const midIndex = Math.floor(path.length / 2);
              const puntoMedio = path[midIndex];

              // Agregar marcador de carro en el punto medio
              const markerCarro = new google.maps.Marker({
                position: puntoMedio,
                map,
                icon: {
                  url:
                    'data:image/svg+xml;charset=UTF-8,' +
                    encodeURIComponent(`${constantesMapa.SvgCarro}`),
                  scaledSize: new google.maps.Size(120, 120),
                  anchor: new google.maps.Point(59, 40),
                },
                title: 'Carro de Inter Rapidisimo 🚗',
              });
            }
          })
          .catch((err) => console.error('Error al trazar ruta:', err));

        // Marcador A (Bogotá)
        const markerA = new google.maps.Marker({
          position: origen,
          map,
          icon: {
            url:
              'data:image/svg+xml;charset=UTF-8,' +
              encodeURIComponent(`${constantesMapa.SvgPuntoA}`),
            scaledSize: new google.maps.Size(40, 50),
          },
          title: 'Bogotá, Cundinamarca',
        });

        const infoA = new google.maps.InfoWindow({
          content: constantesMapa.HtmlContEtiquetaInfoA,
        });
        infoA.open(map, markerA);

        console.log(this.mensajeNovedad);
        const Novedad = new google.maps.Marker({
          position: novedad,
          map,
          icon: {
            url:
              'data:image/svg+xml;charset=UTF-8' +
              encodeURIComponent(`${constantesMapa.SvgNovedad}`),
            scaledSize: new google.maps.Size(40, 50),
          },
        });
        
        const infoNovedad = new google.maps.InfoWindow({
          content:  `<span style="color: orange;">Novedad</span><br><strong>Motivo:</strong><span>${this.mensajeNovedad}</br>la fecha estimada de entrega podría cambiar</span>`,
        });

        infoNovedad.open(map, Novedad);

        // Marcador B (Medellín)
        const markerB = new google.maps.Marker({
          position: destino,
          map,
          icon: {
            url:
              'data:image/svg+xml;charset=UTF-8,' +
              encodeURIComponent(`${constantesMapa.SvgPuntoB}`),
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
            const allCloseBtns = document.querySelectorAll(
              '.gm-ui-hover-effect'
            ) as NodeListOf<HTMLElement>;

            // Normalmente, solo hay uno visible, el último InfoWindow abierto
            allCloseBtns.forEach((btn) => {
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
