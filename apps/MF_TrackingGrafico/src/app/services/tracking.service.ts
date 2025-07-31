import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { environment } from '../../enviroments/environment.development';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import {
  Etapa,
  TrackingResponse,
  TrackingResultado,
} from '../interfaces/tracking.interfaces';

@Injectable({ providedIn: 'root' })
export class TrackingService {
  private apiUrl = `${environment.UrlMicroServicioTracking}`;
  private http = inject(HttpClient);

  obtenerTracking(numeroGuia: string): Observable<TrackingResponse> {
    return this.http.get<TrackingResponse>(`${this.apiUrl}=${numeroGuia}`);
  }

  private datosPorEstado: Record<string, any> = {
    'Envio-Exitoso': {
      RecibimosTuEnvio: '11/07/2025, 11:26 a. m.',
      BodegaOrigen: '11/07/2025, 01:26 p. m.',
      Viajando: '12/07/2025, 11:26 a. m.',
      BodegaDestino: '13/07/2025, 11:26 a. m.',
      Entregado: '14/07/2025, 09:26 a. m.',
    },
    'Pre-Guia': {
      PorIniciar: '10/07/2025, 05:25 a. m.',
      RecibimosTuEnvio: '11/07/2025, 01:25 a. m.',
      BodegaOrigen: '11/07/2025, 09:25 p. m.',
      Viajando: '12/07/2025, 09:25 a. m.',
      BodegaDestino: '13/07/2025, 09:25 a. m.',
      Entregado: '14/07/2025, 10:30 a. m.',
    },
    'Entrega-Fallida': {
      RecibimosTuEnvio: '10/07/2025, 03:25 p. m.',
      BodegaOrigen: '11/07/2025, 11:25 a. m.',
      Viajando: '12/07/2025, 07:25 a. m.',
      BodegaDestino: '13/07/2025, 03:25 a. m.',
      PrimerIntento: '14/07/2025, 08:00 a. m.',
    },
    'Entrega-Oficina': {
      RecibimosTuEnvio: '10/07/2025, 08:25 p. m.',
      BodegaOrigen: '11/07/2025, 04:25 p. m.',
      Viajando: '12/07/2025, 12:25 p. m.',
      BodegaDestino: '13/07/2025, 08:25 a. m.',
      ReclamarOficina: '14/07/2025, 09:00 a. m.',
    },
  };

  private ordenEtapas: Record<string, string[]> = {
    'Envio-Exitoso': [
      'RecibimosTuEnvio',
      'BodegaOrigen',
      'Viajando',
      'BodegaDestino',
      'Entregado',
    ],
    'Pre-Guia': [
      'PorIniciar',
      'RecibimosTuEnvio',
      'BodegaOrigen',
      'Viajando',
      'BodegaDestino',
      'Entregado',
    ],
    'Entrega-Fallida': [
      'RecibimosTuEnvio',
      'BodegaOrigen',
      'Viajando',
      'BodegaDestino',
      'PrimerIntento',
    ],
    'Entrega-Oficina': [
      'RecibimosTuEnvio',
      'BodegaOrigen',
      'Viajando',
      'BodegaDestino',
      'ReclamarOficina',
    ],
  };

  obtenerEtapasPorEstado(estado: string): { etapa: string; fecha: string }[] {
    const data = this.datosPorEstado[estado];
    const orden = this.ordenEtapas[estado];

    if (!data || !orden) return [];

    return orden
      .filter((etapa) => data[etapa])
      .map((etapa) => ({
        etapa,
        fecha: data[etapa],
      }));
  }

  obtenerEstadosDisponibles(): string[] {
    return Object.keys(this.datosPorEstado);
  }

  getDatosSeguimiento(estado: string) {
    const datosMock: any = {
      // 'Envio-Exitoso': {
      //   RecibimosTuEnvio: '15/07/2025 9:30 a.m.',
      //   BodegaOrigen: '15/07/2025 10:15 a.m.',
      //   Viajando: '15/07/2025 11:40 a.m.',
      //   BodegaDestino: '15/07/2025 12:10 p.m.',
      //   Entregado: '15/07/2025 1:25 p.m.',
      //   Estado: 'Envio-Exitoso'
      // },
      // 'Envio-Exitoso': {
      //   RecibimosTuEnvio: '15/07/2025 9:30 a.m.',
      //   BodegaOrigen: '15/07/2025 10:15 a.m.',
      //   Viajando: '15/07/2025 11:40 a.m.',
      //   BodegaDestino: '15/07/2025 12:10 p.m.',
      //   Entregado: '',
      //   Estado: 'Envio-Exitoso'
      // },
      // 'Envio-Exitoso': {
      //   RecibimosTuEnvio: '15/07/2025 9:30 a.m.',
      //   BodegaOrigen: '15/07/2025 10:15 a.m.',
      //   Viajando: '',
      //   BodegaDestino: '',
      //   Entregado: '',
      //   Estado: 'Envio-Exitoso'
      // },
      'Envio-Exitoso': {
        RecibimosTuEnvio: '15/07/2025 9:30 a.m.',
        BodegaOrigen: '15/07/2025 10:15 a.m.',
        Viajando: '15/07/2025 10:15 a.m.',
        BodegaDestino: '',
        Entregado: '',
        Estado: 'Envio-Exitoso',
      },
      // 'Pre-Guia': {
      //   PorIniciar: '15/07/2025 7:00 a.m.',
      //   RecibimosTuEnvio: '15/07/2025 9:30 a.m.',
      //   BodegaOrigen: '15/07/2025 10:15 a.m.',
      //   Viajando: '15/07/2025 11:40 a.m.',
      //   BodegaDestino: '15/07/2025 12:10 p.m.',
      //   Entregado: 'Pendiente',
      //   Estado: 'Pre-Guia'
      // },
      'Pre-Guia': {
        PorIniciar: '15/07/2025 7:00 a.m.',
        RecibimosTuEnvio: '15/07/2025 9:30 a.m.',
        BodegaOrigen: '15/07/2025 10:15 a.m.',
        Viajando: '',
        BodegaDestino: '',
        Entregado: 'Pendiente',
        Estado: 'Pre-Guia',
      },
      'Entrega-Fallida': {
        RecibimosTuEnvio: '15/07/2025 9:30 a.m.',
        BodegaOrigen: '15/07/2025 10:15 a.m.',
        Viajando: '15/07/2025 11:40 a.m.',
        BodegaDestino: '15/07/2025 12:10 p.m.',
        PrimerIntento: '15/07/2025 1:50 p.m.',
        Estado: 'Entrega-Fallida',
      },
      'Entrega-Oficina': {
        RecibimosTuEnvio: '15/07/2025 9:30 a.m.',
        BodegaOrigen: '15/07/2025 10:15 a.m.',
        Viajando: '15/07/2025 11:40 a.m.',
        BodegaDestino: '15/07/2025 12:10 p.m.',
        ReclamarOficina: '15/07/2025 4:00 p.m.',
        Estado: 'Entrega-Oficina',
      },
    };

    return of(datosMock[estado]);
  }

  private readonly colores = [
    '#0d6efd',
    '#6f42c1',
    '#ffc107',
    '#20c997',
    '#198754',
    '#dc3545',
  ];

  private readonly estadoEtapasOrden: Record<
    EstadoTracking,
    (keyof TrackingResultado)[]
  > = {
    [EstadoTracking.EnvioExitoso]: [
      'recibimosTuEnvio',
      'bodegaOrigen',
      'viajando',
      'bodegaDestino',
      'entregado',
    ],
    [EstadoTracking.PreGuia]: [
      'porIniciar',
      'recibimosTuEnvio',
      'bodegaOrigen',
      'viajando',
      'bodegaDestino',
      'entregado',
    ],
    [EstadoTracking.EntregaFallida]: [
      'recibimosTuEnvio',
      'bodegaOrigen',
      'viajando',
      'bodegaDestino',
      'primerIntento',
    ],
    [EstadoTracking.EntregaOficina]: [
      'recibimosTuEnvio',
      'bodegaOrigen',
      'viajando',
      'bodegaDestino',
      'reclamarOficina',
    ],
    [EstadoTracking.PrimerIntento]: [
      'recibimosTuEnvio',
      'bodegaOrigen',
      'viajando',
      'bodegaDestino',
      'primerIntento',
    ],
  };

  private readonly etiquetas: Record<string, string> = {
    porIniciar: 'Por iniciar',
    recibimosTuEnvio: 'Recibimos tu envío',
    bodegaOrigen: 'Bodega de origen',
    viajando: 'En tránsito',
    bodegaDestino: 'Bodega de destino',
    entregado: 'Entregado',
    primerIntento: 'Primer intento de entrega',
    reclamarOficina: 'Disponible para recoger',
  };
  /*  
  construirEtapas(estado: EstadoTracking, resultado: TrackingResultado): Etapa[] {
    const orden = this.estadoEtapasOrden[estado] || [];

    return orden.map((clave, index) => ({
      titulo: this.etiquetas[clave] || clave,
      fecha: resultado[clave] ?? 'Pendiente',
      color: this.colores[index % this.colores.length]
    }));
  }
  */

  construirEtapas(
    estado: EstadoTracking,
    resultado: TrackingResultado
  ): Etapa[] {
    // Normalizar el nombre del estado para evitar problemas de mayúsculas/minúsculas
    const estadoNormalizado = String(estado).trim() as EstadoTracking;
    //const estadoNormalizado = String(estado).trim();

    // Intentar obtener el orden exacto
    let orden = this.estadoEtapasOrden[estadoNormalizado];

    // Si no se encontró, intentar sin guiones y en minúsculas
    if (!orden) {
      const estadosDisponibles = Object.keys(this.estadoEtapasOrden);
      const coincidencia = estadosDisponibles.find(
        (e) =>
          e.toLowerCase().replace(/-/g, '') ===
          estadoNormalizado.toLowerCase().replace(/-/g, '')
      );
      if (coincidencia) {
        orden = this.estadoEtapasOrden[coincidencia as EstadoTracking];
      }

      // if (coincidencia) {
      //   orden = this.estadoEtapasOrden[coincidencia];
      // }
    }

    // Si aún no hay orden, registrar advertencia y devolver vacío
    if (!orden) {
      console.warn(
        `⚠️ No se encontró configuración de etapas para el estado: "${estadoNormalizado}"`
      );
      return [];
    }

    return orden.map((clave, index) => {
      const valor = resultado[clave] ?? null;

      return {
        titulo: this.etiquetas[clave] || clave,
        fecha:
          valor && String(valor).trim() !== ''
            ? this.formatearFecha(valor)
            : 'Pendiente',
        color: this.colores[index % this.colores.length],
      };
    });
  }

  private formatearFecha(valor: string | Date): string {
    if (!valor) return 'Pendiente';

    try {
      const fecha = new Date(valor);
      if (isNaN(fecha.getTime())) return String(valor); // si no es fecha válida, devolver como texto
      return fecha.toLocaleString('es-CO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return String(valor);
    }
  }

  obtenerIndiceUltimaEtapaConFecha(etapas: Etapa[]): number {
    return etapas.reduce(
      (ultimo, etapa, index) => (etapa.fecha !== 'Pendiente' ? index : ultimo),
      0
    );
  }
}
