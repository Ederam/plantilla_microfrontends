import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';
import { TrackingService } from '../services/tracking.service';
import { TrackingEtapasService } from '../services/tracking-etapas.service';
import { EstadoTracking } from '../enums/estado-tracking.enum';


@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './TrackingTimeline.html', // 👈 Usamos template externo
  styleUrl: './TrackingTimeline.css',
})
export class TrackingTimeline implements OnInit {
  @Input() numeroGuia = '1004'; // configurable desde el padre
  etapas: Etapa[] = [];
  ultimaEtapaConFechaIndex = 0;

  private trackingService = inject(TrackingService);
  private etapasService = inject(TrackingEtapasService);

  ngOnInit(): void {
    this.trackingService.obtenerTracking(this.numeroGuia).subscribe({
      next: (response) => {
        if (!response.operacionExitosa || !response.resultado) {
          console.error('Error en la respuesta:', response.mensaje || response.errores);
          return;
        }

        const resultado: TrackingResultado = response.resultado;
        const estado = resultado.estado as EstadoTracking;

        this.etapas = this.etapasService.construirEtapas(estado, resultado);
        this.ultimaEtapaConFechaIndex = this.etapasService.obtenerIndiceUltimaEtapaConFecha(this.etapas);
      },
      error: (err) => console.error('Error HTTP:', err)
    });
  }

}

