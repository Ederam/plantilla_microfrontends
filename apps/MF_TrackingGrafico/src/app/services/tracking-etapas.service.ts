import { Injectable } from '@angular/core';
import { EstadoTracking } from '../enums/estado-tracking.enum';
import { EtapaEstado } from '../enums/etapa.enum';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';

@Injectable({ providedIn: 'root' })
export class TrackingEtapasService {
  private readonly colores = [
    '#0d6efd', '#6f42c1', '#ffc107', '#20c997', '#198754', '#dc3545'
  ];

  private readonly estadoEtapasOrden: Record<
    EstadoTracking,
    (keyof TrackingResultado)[]
  > = {
    [EstadoTracking.EnvioExitoso]: [
      'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregado'
    ],
    [EstadoTracking.PreGuia]: [
      'porIniciar', 'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregado'
    ],
    [EstadoTracking.EntregaFallida]: [
      'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'primerIntento'
    ],
    [EstadoTracking.EntregaOficina]: [
      'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'reclamarOficina'
    ],
    [EstadoTracking.PrimerIntento]: [
      'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'primerIntento'
    ],
    [EstadoTracking.EnCurso]:[
      'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregaEstimada'
    ]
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
    entregaEstimada: 'Entrega Estimada'
  };

  construirEtapas(
    estado: EstadoTracking,
    resultado: TrackingResultado
  ): Etapa[] {
    const orden = this.estadoEtapasOrden[estado] || [];
    
    
    return orden.map((clave, index) => {
      const valor = resultado[clave];
      const hayFecha = !!valor && String(valor).trim() !== '';
      return {
        titulo: this.etiquetas[clave] || clave,
        fecha: hayFecha ? String(valor) : null,
        estado: hayFecha ? this.etiquetas[clave] === this.etiquetas['entregaEstimada'] ?  EtapaEstado.Estimada :EtapaEstado.Completada :  EtapaEstado.Pendiente,
        color: this.colores[index % this.colores.length]
      };
    });
  }

  obtenerIndiceUltimaEtapaConFecha(etapas: Etapa[]): number {     
    
    return etapas.reduce(            
      (ultimo, etapa, index) =>      
        etapa.estado === EtapaEstado.Completada ?  index:ultimo,
      0
    );
  }
}
