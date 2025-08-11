import { Injectable } from '@angular/core';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { TRACKING_ETAPAS_MAP } from '../config/tracking-etapas.config';

@Injectable({ providedIn: 'root' })
export class TrackingEtapasService {
  construirEtapas(estado: EstadoTracking, resultado: TrackingResultado): Etapa[] {
    const config = TRACKING_ETAPAS_MAP[estado];
    if (!config) return [];

    return config.map(etapaConfig => ({
      titulo: etapaConfig.titulo,
      fecha: resultado[etapaConfig.key] ?? null,
      estado: etapaConfig.estado,
      color: etapaConfig.color,
    }));
  }

  obtenerIndiceUltimaEtapaConFecha(etapas: Etapa[]): number {
    return [...etapas]
      .map((e, idx) => e.fecha ? idx : -1)
      .filter(idx => idx !== -1)
      .pop() ?? 0;
  }
}
