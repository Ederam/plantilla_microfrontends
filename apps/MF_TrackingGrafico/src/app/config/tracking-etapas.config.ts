import { EstadoTracking } from '../enums/estado-tracking.enum';
import { TrackingResultado } from '../interfaces/tracking.interfaces';

export const ETIQUETAS: Record<string, string> = {
  porIniciar: 'Por iniciar',
  recibimosTuEnvio: 'Recibimos tu envío',
  bodegaOrigen: 'Bodega de origen',
  viajando: 'En tránsito',
  viajando2: 'En camino hacia ti',
  bodegaDestino: 'Bodega de destino',
  entregado: 'Entregado',
  primerIntento: 'Primer intento de entrega',
  reclamarOficina: 'Disponible para recoger',
  entregaEstimada: 'Entrega Estimada'
};

export const ESTADO_ETAPAS_ORDEN: Record<EstadoTracking, (keyof TrackingResultado)[]> = {
  [EstadoTracking.EnvioExitoso]: ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregado'],
  [EstadoTracking.PreGuia]: ['porIniciar', 'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregado'],
  [EstadoTracking.EntregaFallida]: ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'primerIntento'],
  [EstadoTracking.EntregaOficina]: ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'reclamarOficina'],
  [EstadoTracking.PrimerIntento]: ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'primerIntento'],
  [EstadoTracking.EnCurso]:['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregaEstimada']
};

export const COLORES_ETAPAS = ['#0d6efd', '#6f42c1', '#ffc107', '#20c997', '#198754', '#dc3545'];
