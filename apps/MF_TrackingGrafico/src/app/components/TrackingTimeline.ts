import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './TrackingTimeline.html' // 👈 Usamos template externo
})
export class TrackingTimeline {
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