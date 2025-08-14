import { Injectable } from '@angular/core';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { TRACKING_ETAPAS_MAP } from '../config/tracking-etapas.config';
import { EtapaEstado } from '../enums/etapa.enum';

@Injectable({ providedIn: 'root' })
export class TrackingEtapasService {
  /*construirEtapas(
    estado: EstadoTracking,
    resultado: TrackingResultado
  ): Etapa[] {
    const config = TRACKING_ETAPAS_MAP[estado];
    if (!config) return [];

    return config.map((etapaConfig) => ({
      titulo: etapaConfig.titulo,
      fecha: resultado[etapaConfig.key] ?? null,
      estado: etapaConfig.estado,
      color: etapaConfig.color,
    }));
  }*/

  construirEtapas(
    estado: EstadoTracking,
    resultado: TrackingResultado,
    mostrarPorIniciar = false
  ): Etapa[] {
    const config = TRACKING_ETAPAS_MAP[estado];
    if (!config) return [];

    // Si NO es preenvío, ocultamos "Por iniciar"
    const base = mostrarPorIniciar
      ? config
      : config.filter(c => c.titulo !== 'Por iniciar' && c.estado !== EtapaEstado.PorIniciar);


    return config.map((etapaConfig) => ({
      titulo: etapaConfig.titulo,
      fecha: resultado[etapaConfig.key] ?? null,
      estado: etapaConfig.estado,
      color: etapaConfig.color,
    }));
  }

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
    // return (
    //   [...etapas]
    //     .map((e, idx) => (e.fecha ? idx : -1))
    //     .filter((idx) => idx !== -1)
    //     .pop() ?? 0
    // );
  }

  normaliza(s: string) {
    return (s || '').toLowerCase().replace(/\s|_/g, '-'); // "En curso" -> "en-curso"
  }
}
