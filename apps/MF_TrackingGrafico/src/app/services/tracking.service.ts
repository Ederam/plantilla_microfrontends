import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TrackingService {
  private datosPorEstado: Record<string, any> = {
    'Envio-Exitoso': {
      RecibimosTuEnvio: '11/07/2025, 11:26 a. m.',
      BodegaOrigen: '11/07/2025, 01:26 p. m.',
      Viajando: '12/07/2025, 11:26 a. m.',
      BodegaDestino: '13/07/2025, 11:26 a. m.',
      Entregado: '14/07/2025, 09:26 a. m.'
    },
    'Pre-Guia': {
      PorIniciar: '10/07/2025, 05:25 a. m.',
      RecibimosTuEnvio: '11/07/2025, 01:25 a. m.',
      BodegaOrigen: '11/07/2025, 09:25 p. m.',
      Viajando: '12/07/2025, 09:25 a. m.',
      BodegaDestino: '13/07/2025, 09:25 a. m.',
      Entregado: '14/07/2025, 10:30 a. m.'
    },
    'Entrega-Fallida': {
      RecibimosTuEnvio: '10/07/2025, 03:25 p. m.',
      BodegaOrigen: '11/07/2025, 11:25 a. m.',
      Viajando: '12/07/2025, 07:25 a. m.',
      BodegaDestino: '13/07/2025, 03:25 a. m.',
      PrimerIntento: '14/07/2025, 08:00 a. m.'
    },
    'Entrega-Oficina': {
      RecibimosTuEnvio: '10/07/2025, 08:25 p. m.',
      BodegaOrigen: '11/07/2025, 04:25 p. m.',
      Viajando: '12/07/2025, 12:25 p. m.',
      BodegaDestino: '13/07/2025, 08:25 a. m.',
      ReclamarOficina: '14/07/2025, 09:00 a. m.'
    }
  };

  private ordenEtapas: Record<string, string[]> = {
    'Envio-Exitoso': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'Entregado'],
    'Pre-Guia': ['PorIniciar', 'RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'Entregado'],
    'Entrega-Fallida': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'PrimerIntento'],
    'Entrega-Oficina': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'ReclamarOficina']
  };

  obtenerEtapasPorEstado(estado: string): { etapa: string, fecha: string }[] {
    const data = this.datosPorEstado[estado];
    const orden = this.ordenEtapas[estado];

    if (!data || !orden) return [];

    return orden
      .filter(etapa => data[etapa])
      .map(etapa => ({
        etapa,
        fecha: data[etapa]
      }));
  }

  obtenerEstadosDisponibles(): string[] {
    return Object.keys(this.datosPorEstado);
  }
}
