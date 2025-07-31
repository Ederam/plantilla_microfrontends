import { Injectable } from '@angular/core';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';

@Injectable({ providedIn: 'root' })
export class TrackingEtapasService {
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
      'viajando2',
      'entregado',
    ],
    [EstadoTracking.PreGuia]: [
      'porIniciar',
      'recibimosTuEnvio',
      'bodegaOrigen',
      'viajando',
      'bodegaDestino',
      'viajando2',
      'entregado',
    ],
    [EstadoTracking.EntregaFallida]: [
      'recibimosTuEnvio',
      'bodegaOrigen',
      'viajando',
      'bodegaDestino',
      'viajando2',
      'primerIntento',
    ],
    [EstadoTracking.EntregaOficina]: [
      'recibimosTuEnvio',
      'bodegaOrigen',
      'viajando',
      'bodegaDestino',
      'viajando2',
      'reclamarOficina',
    ],
    [EstadoTracking.PrimerIntento]: [
      'recibimosTuEnvio',
      'bodegaOrigen',
      'viajando',
      'bodegaDestino',
      'viajando2',
      'primerIntento',
    ],
  };

  private readonly etiquetas: Record<string, string> = {
    porIniciar: 'Por iniciar',
    recibimosTuEnvio: 'Recibimos tu envío',
    bodegaOrigen: 'Bodega de origen',
    viajando: 'Viajando', //En tránsito
    bodegaDestino: 'Bodega de destino',
    viajando2: 'Viajando', //'En camino hacia ti'
    entregado: 'Entregado',
    primerIntento: '1° intento de entrega',
    reclamarOficina: 'Disponible para recoger',
  };

  construirEtapas(
    estado: EstadoTracking,
    resultado: TrackingResultado
  ): Etapa[] {
    console.log('Estado recibido:', estado);
    // Si necesitas hacer una conversión de estado, usa el enum EstadoTracking
    // Por ejemplo, si quieres tratar "Primer-Intento" como "EntregaFallida":
    // if (estado === EstadoTracking.PrimerIntento) {
    //   estado = EstadoTracking.EntregaFallida;
    // }
    console.log('Orden encontrado:', this.estadoEtapasOrden[estado]);

    const orden = this.estadoEtapasOrden[estado] || [];

    if (orden.length === 0) {
      console.warn(
        `No se encontró configuración de etapas para el estado: ${estado}`
      );
    }

    return orden.map((clave, index) => ({
      titulo: this.etiquetas[clave] || clave,
      // fecha: resultado[clave] ?? 'Pendiente',
      fecha:
        resultado[clave] && resultado[clave].trim() !== ''
          ? resultado[clave]
          : 'Pendiente',
      

      color: this.colores[index % this.colores.length],
    }));
  }

  obtenerIndiceUltimaEtapaConFecha(etapas: Etapa[]): number {
    return etapas.reduce(
      (ultimo, etapa, index) => (etapa.fecha !== 'Pendiente' ? index : ultimo),
      0
    );
  }
}
