/// <reference types="google.maps" />

import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { Loader } from '@googlemaps/js-api-loader';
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
      libraries: ['places'],
    });

    loader.load().then(() => {
      const map = new google.maps.Map(
        this.mapaEl.nativeElement as HTMLElement,
        {
          center: { lat: 4.711, lng: -74.0721 },
          zoom: 12,
          styles: [
          {
            elementType: 'geometry',
            stylers: [{ color: '#f5f5f5' }],
          },
          {
            elementType: 'labels.icon',
            stylers: [{ visibility: 'off' }],
          },
          {
            elementType: 'labels.text.fill',
            stylers: [{ color: '#616161' }],
          },
          {
            elementType: 'labels.text.stroke',
            stylers: [{ color: '#f5f5f5' }],
          },
          {
            featureType: 'administrative.land_parcel',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#bdbdbd' }],
          },
          {
            featureType: 'poi',
            elementType: 'geometry',
            stylers: [{ color: '#eeeeee' }],
          },
          {
            featureType: 'poi',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#757575' }],
          },
          {
            featureType: 'poi.park',
            elementType: 'geometry',
            stylers: [{ color: '#e5e5e5' }],
          },
          {
            featureType: 'poi.park',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#9e9e9e' }],
          },
          {
            featureType: 'road',
            elementType: 'geometry',
            stylers: [{ color: '#ffffff' }],
          },
          {
            featureType: 'road.arterial',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#757575' }],
          },
          {
            featureType: 'road.highway',
            elementType: 'geometry',
            stylers: [{ color: '#dadada' }],
          },
          {
            featureType: 'road.highway',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#616161' }],
          },
          {
            featureType: 'road.local',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#9e9e9e' }],
          },
          {
            featureType: 'transit.line',
            elementType: 'geometry',
            stylers: [{ color: '#e5e5e5' }],
          },
          {
            featureType: 'transit.station',
            elementType: 'geometry',
            stylers: [{ color: '#eeeeee' }],
          },
          {
            featureType: 'water',
            elementType: 'geometry',
            stylers: [{ color: '#c9c9c9' }],
          },
          {
            featureType: 'water',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#9e9e9e' }],
          },
        ],
          streetViewControl: false,
          mapTypeControl: false,
          mapTypeId: 'roadmap',
        }
      );

      // 1) TRAZAR LA RUTA
      const directionsService = new google.maps.DirectionsService();
      const directionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true, // ocultamos los marcadores por defecto
        map,
        polylineOptions: {
          strokeColor: '#5c6bc0',
          strokeWeight: 6,
        },
      });

      const origen   = { lat: 4.60971, lng: -74.08175 }; // Bogotá
      const destino  = { lat: 6.24420, lng: -75.58121 }; // Medellín

      directionsService
        .route({
          origin:    origen,
          destination: destino,
          travelMode: google.maps.TravelMode.DRIVING

        })
        .then(res => {
          directionsRenderer.setDirections(res);
        })
        .catch(err => console.error('Error al trazar ruta:', err));

      // 2) MARCADORES A y B
      const markerA = new google.maps.Marker({
        position: origen,
        map,
        label: {
          text: 'A',
          fontWeight: 'bold',
          color: 'white',
        },
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: '#1e88e5',
          fillOpacity: 1,
          strokeWeight: 0,
        },
      });
      const infoA = new google.maps.InfoWindow({
        content: `<strong>Origen</strong><br>Bogotá, Cundinamarca`,
      });
      markerA.addListener('click', () => infoA.open(map, markerA));
      infoA.open(map, markerA);

      const markerB = new google.maps.Marker({
        position: destino,
        map,
        label: {
          text: 'B',
          fontWeight: 'bold',
          color: 'white',
        },
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: '#d32f2f',
          fillOpacity: 1,
          strokeWeight: 0,
        },
      });
      const infoB = new google.maps.InfoWindow({
        content: `<strong>Destino</strong><br>Medellín, Antioquia`,
      });
      markerB.addListener('click', () => infoB.open(map, markerB));
      infoB.open(map, markerB);

    }).catch(err => {
      console.error('Error cargando Google Maps:', err);
    });
  }
}
