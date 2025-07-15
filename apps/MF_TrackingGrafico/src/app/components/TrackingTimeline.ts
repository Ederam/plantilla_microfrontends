import { Component,Input, OnInit, inject, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrackingService } from '../services/tracking.service';

interface Etapa {
  titulo: string;
  fecha: string;
  color: string;
}
@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './TrackingTimeline.html', // 👈 Usamos template externo
  styleUrl: './TrackingTimeline.css',
})
export class TrackingTimeline implements OnInit {
  // @Input() estado = 'Envio-Exitoso'; // Valor por defecto 
  @Input() estado = 'Pre-Guia'; // Valor por defecto 
  // @Input() estado = 'Entrega-Fallida'; // Valor por defecto 
  // @Input() estado = 'Entrega-Oficina'; // Valor por defecto 
  etapas_Old: { etapa: string; fecha: string }[] = [];
  etapas: Etapa[] = [];

  private trackingService = inject(TrackingService);

  /*
  ngOnInit(): void {
    // const estado = 'Envio-Exitoso'; // <- puedes cambiarlo por 'Pre-Guia', etc.
    const estado = 'Pre-Guia'; // o 'Entrega-Fallida'

    

    //this.seguimientoService.getDatosSeguimiento(estado).subscribe(data => {
    this.trackingService.getDatosSeguimiento(estado).subscribe(data => {
      if (!data) return;

      const estadoEtapasOrden: Record<string, string[]> = {
        'Envio-Exitoso': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'Entregado'],
        'Pre-Guia': ['PorIniciar', 'RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'Entregado'],
        'Entrega-Fallida': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'PrimerIntento'],
        'Entrega-Oficina': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'ReclamarOficina']
      };

      const colores = ['#0d6efd', '#6f42c1', '#ffc107', '#20c997', '#198754', '#dc3545'];

      const orden = estadoEtapasOrden[data.Estado] || [];
      this.etapas = orden.map((clave, i) => ({
        titulo: clave,
        fecha: data[clave] || 'Pendiente',
        color: colores[i % colores.length]
      }));
    });
  }
  */
  ngOnInit(): void {
    if (this.estado) {
      this.cargarEtapas(this.estado);
    }
  }

  cargarEtapas(estado: string) {
    this.trackingService.getDatosSeguimiento(estado).subscribe(data => {
      if (!data) return;

      const estadoEtapasOrden: Record<string, string[]> = {
        'Envio-Exitoso': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'Entregado'],
        'Pre-Guia': ['PorIniciar', 'RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'Entregado'],
        'Entrega-Fallida': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'PrimerIntento'],
        'Entrega-Oficina': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'ReclamarOficina']
      };

      const colores = ['#0d6efd', '#6f42c1', '#ffc107', '#20c997', '#198754', '#dc3545'];

      const orden = estadoEtapasOrden[data.Estado] || [];
      this.etapas = orden.map((clave, i) => ({
        titulo: this.normalizarTitulo(clave),
        fecha: data[clave] || 'Pendiente',
        color: colores[i % colores.length]
      }));
    });
  }

  private normalizarTitulo(etapa: string): string {
    return etapa
      .replace(/([A-Z])/g, ' $1') // separa palabras compuestas
      .replace(/^./, t => t.toUpperCase())
      .trim();
  }

  

  // ngOnChanges(changes: SimpleChanges): void {
  //   if (changes['estado']) {
  //     this.etapas = this.trackingService.obtenerEtapasPorEstado(this.estado);
  //   }
  // }

  getEtiqueta(etapa: string): string {
    const etiquetas: Record<string, string> = {
      PorIniciar: 'Por iniciar',
      RecibimosTuEnvio: 'Recibimos tu envío',
      BodegaOrigen: 'Bodega de origen',
      Viajando: 'En tránsito',
      BodegaDestino: 'Bodega de destino',
      Entregado: 'Entregado',
      PrimerIntento: 'Primer intento de entrega',
      ReclamarOficina: 'Disponible para recoger'
    };
    return etiquetas[etapa] || etapa;
  }

  /*
  etapas = [
    {
      titulo: 'Pedido recibido',
      descripcion: 'Hemos recibido tu pedido y estamos procesándolo.',
      fecha: '15/07/2025 9:30 a.m.',
      color: '#0d6efd'
    },
    {
      titulo: 'En bodega',
      descripcion: 'Tu pedido está siendo preparado.',
      fecha: '15/07/2025 10:15 a.m.',
      color: '#6f42c1'
    },
    {
      titulo: 'En tránsito',
      descripcion: 'El pedido salió a reparto.',
      fecha: '15/07/2025 11:40 a.m.',
      color: '#ffc107'
    },
    {
      titulo: 'Entregado',
      descripcion: 'El pedido fue entregado con éxito.',
      fecha: '15/07/2025 1:25 p.m.',
      color: '#198754'
    }
  ];
  */
}


/*
import { Component, Input, OnChanges, SimpleChanges,inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrackingService } from '../services/tracking.service';

@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './TrackingTimeline.html',
  styleUrl: './TrackingTimeline.css',
})
export class TrackingTimeline implements OnChanges{
  @Input() estado = '';
  etapas: { etapa: string; fecha: string }[] = [];

  private trackingService = inject(TrackingService);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['estado']) {
      this.etapas = this.trackingService.obtenerEtapasPorEstado(this.estado);
    }
  }

  getEtiqueta(etapa: string): string {
    const etiquetas: Record<string, string> = {
      PorIniciar: 'Por iniciar',
      RecibimosTuEnvio: 'Recibimos tu envío',
      BodegaOrigen: 'Bodega de origen',
      Viajando: 'En tránsito',
      BodegaDestino: 'Bodega de destino',
      Entregado: 'Entregado',
      PrimerIntento: 'Primer intento de entrega',
      ReclamarOficina: 'Disponible para recoger'
    };
    return etiquetas[etapa] || etapa;
  }
}
*/