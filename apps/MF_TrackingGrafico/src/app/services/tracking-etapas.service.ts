import { Injectable } from '@angular/core';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';

@Injectable({ providedIn: 'root' })
export class TrackingEtapasService {
  private readonly colores = ['#0d6efd', '#6f42c1', '#ffc107', '#20c997', '#198754', '#dc3545'];

  private readonly estadoEtapasOrden: Record<EstadoTracking, (keyof TrackingResultado)[]> = {
    [EstadoTracking.EnvioExitoso]: ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregado'],
    [EstadoTracking.PreGuia]: ['porIniciar', 'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregado'],
    [EstadoTracking.EntregaFallida]: ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'primerIntento'],
    [EstadoTracking.EntregaOficina]: ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'reclamarOficina']
  };

  private readonly etiquetas: Record<string, string> = {
    porIniciar: 'Por iniciar',
    recibimosTuEnvio: 'Recibimos tu envío',
    bodegaOrigen: 'Bodega de origen',
    viajando: 'En tránsito',
    bodegaDestino: 'Bodega de destino',
    entregado: 'Entregado',
    primerIntento: 'Primer intento de entrega',
    reclamarOficina: 'Disponible para recoger'
  };

  construirEtapas(estado: EstadoTracking, resultado: TrackingResultado): Etapa[] {
    const orden = this.estadoEtapasOrden[estado] || [];

    return orden.map((clave, index) => ({
      titulo: this.etiquetas[clave] || clave,
      // fecha: resultado[clave] ?? 'Pendiente',
      fecha: resultado[clave] && resultado[clave].trim() !== '' ? resultado[clave] : 'Pendiente',
      // fecha: resultado[clave] && resultado[clave].trim() !== '' ? new Date(resultado[clave]) : 'Pendiente',

      color: this.colores[index % this.colores.length]
    }));
  }

  obtenerIndiceUltimaEtapaConFecha(etapas: Etapa[]): number {
    return etapas.reduce((ultimo, etapa, index) => etapa.fecha !== 'Pendiente' ? index : ultimo, 0);
  }
}
