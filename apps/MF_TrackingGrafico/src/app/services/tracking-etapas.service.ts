import { Injectable } from '@angular/core';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { TRACKING_ETAPAS_MAP } from '../config/tracking-etapas.config';

export interface ConstruirEtapasOpts {
  incluirPorIniciar?: boolean; // ← NUEVO
}

@Injectable({ providedIn: 'root' })
export class TrackingEtapasService {
  construirEtapas(
    estado: EstadoTracking,
    resultado: TrackingResultado,
    opts: ConstruirEtapasOpts = {}
  ): Etapa[] {
    const config = TRACKING_ETAPAS_MAP[estado];
    if (!config) return [];

    const incluirPI = !!opts.incluirPorIniciar; // no inferimos por la fecha

    return (
      config
        // si el item es porIniciar, solo se incluye cuando el flag lo permite
        .filter((c) => c.key !== 'porIniciar' || incluirPI)
        .map((c) => ({
          titulo: c.titulo,
          fecha: (resultado as any)[c.key] ?? null,
          estado: c.estado,
          color: c.color,
        }))
    );
  }

  /**
   * Función que devuelve la etapa donde se va a pintar el carrito
   * @param etapas
   * @param estadoTracking
   * @returns
   */
  obtenerIndiceUltimaEtapaConFecha(
    etapas: Etapa[],
    estadoTracking: string
  ): number {
    const isEnCurso = estadoTracking === 'En-Curso';

    // helper: último índice que cumpla el predicado
    const findLastIndex = (arr: Etapa[], pred: (e: Etapa) => boolean) => {
      for (let i = arr.length - 1; i >= 0; i--) if (pred(arr[i])) return i;
      return -1;
    };

    if (isEnCurso) {
      // 1) si "Viajando/Transito" tiene fecha, devolver esa
      const idxViajando = findLastIndex(
        etapas,
        (e) =>
          !!e.fecha &&
          (e.titulo === 'Viajando' ||
            e.estado === 'Transito') /* o EtapaEstado.Transito */
      );
      if (idxViajando !== -1) return idxViajando;

      // 2) si no, tomar la última con fecha pero
      //    **ignorando "Entrega estimada"**
      const idxSinEstimado = findLastIndex(
        etapas,
        (e) => !!e.fecha && e.titulo !== 'Entrega estimada'
        /* o e.estado !== EtapaEstado.EntregaEstimada */
      );
      if (idxSinEstimado !== -1) return idxSinEstimado;
    }

    // Fallback general: última con fecha (comportamiento anterior)
    const idxGeneral = findLastIndex(etapas, (e) => !!e.fecha);
    return idxGeneral !== -1 ? idxGeneral : 0;
  }
}
