import { Injectable } from '@angular/core';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { TRACKING_ETAPAS_MAP } from '../config/tracking-etapas.config';
import { EtapaEstado } from '../enums/etapa.enum';

@Injectable({ providedIn: 'root' })
export class TrackingEtapasService {
  /**
   * Construye la lista de etapas a partir del estado y el resultado.
   * - Si `mostrarPorIniciar` = false, se oculta la etapa "Por iniciar" (por título o por enum).
   * - Si `mostrarPorIniciar` = true, se incluye normalmente.
   */
  construirEtapas(
    estado: EstadoTracking,
    resultado: TrackingResultado,
    mostrarPorIniciar = false
  ): Etapa[] {
    const config = TRACKING_ETAPAS_MAP[estado];
    if (!config) return [];

    // Normalizador defensivo para no depender del texto exacto del título
    const normaliza = (s: string) => (s || '').toLowerCase().replace(/\s|_/g, '-');

    // Si NO es preenvío, filtramos "Por iniciar" por título o por enum
    const base = mostrarPorIniciar
      ? config
      : config.filter(c =>
          !(c.estado === EtapaEstado.PorIniciar || normaliza(c.titulo) === 'por-iniciar')
        );

    // OJO: aquí mapeamos sobre "base" (no sobre "config")
    return base.map((etapaConfig) => ({
      titulo: etapaConfig.titulo,
      fecha: (resultado as any)[etapaConfig.key] ?? null,
      estado: etapaConfig.estado,
      color: etapaConfig.color,
    }));
  }

  /**
   * Regresa el índice de la última etapa con fecha.
   * - Si el estado es En-Curso:
   *   1) Prioriza la etapa de tránsito (Transito/Viajando) si tiene fecha.
   *   2) Si no, toma la última con fecha ignorando "Entrega estimada".
   * - Fallback: última con fecha.
   */
  obtenerIndiceUltimaEtapaConFecha(
    etapas: Etapa[],
    estadoTracking: EstadoTracking | string
  ): number {
    if (!etapas?.length) return 0;

    const asEnum = String(estadoTracking) as EstadoTracking;
    const findLastIndex = (arr: Etapa[], pred: (e: Etapa) => boolean) => {
      for (let i = arr.length - 1; i >= 0; i--) if (pred(arr[i])) return i;
      return -1;
    };

    const esEnCurso =
      asEnum === EstadoTracking.EnCurso || String(estadoTracking) === 'En-Curso';

    if (esEnCurso) {
      // 1) Preferimos tránsito si existe fecha
      const idxTransito = findLastIndex(
        etapas,
        (e) =>
          !!e.fecha &&
          (
            e.estado === EtapaEstado.Transito ||
            e.titulo === 'Viajando' // por compatibilidad si aún usas el texto
          )
      );
      if (idxTransito !== -1) return idxTransito;

      // 2) Última con fecha ignorando "Entrega estimada"
      const idxSinEstimado = findLastIndex(
        etapas,
        (e) =>
          !!e.fecha &&
          e.estado !== EtapaEstado.Estimada &&
          e.titulo !== 'Entrega estimada'
      );
      if (idxSinEstimado !== -1) return idxSinEstimado;
    }

    // Fallback: última con fecha
    const idxGeneral = findLastIndex(etapas, (e) => !!e.fecha);
    return idxGeneral !== -1 ? idxGeneral : 0;
  }
}
