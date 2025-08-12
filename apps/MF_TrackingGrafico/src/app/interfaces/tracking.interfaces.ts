import { EtapaEstado } from '../enums/etapa.enum';
export interface Etapa {
  titulo: string;
  fecha: string | null; // null cuando no hay fecha real
  estado: EtapaEstado; // usamos el enum en vez de un string suelto
  color: string;
}

export interface TrackingResultado {
  estado: string;
  porIniciar: string | null;
  recibimosTuEnvio: string | null;
  bodegaOrigen: string | null;
  viajando: string | null;
  bodegaDestino: string | null;
  enCaminoHaciaTi: string | null;
  primerIntento: string | null;
  reclamarOficina: string | null;
  entregado: string | null;
  entregaEstimada:string | null;
  devueltoRemitente: string | null;
}

export interface TrackingResponse {
  operacionExitosa: boolean;
  mensaje: string | null;
  errores: string[];
  resultado: TrackingResultado;
}

export interface TrackingResultado {
  estado: string;
  porIniciar: string | null;
  recibimosTuEnvio: string | null;
  bodegaOrigen: string | null;
  viajando: string | null;
  bodegaDestino: string | null;
  primerIntento: string | null;
  reclamarOficina: string | null;
  entregado: string | null;
}

export interface MotivoIntentoEntrega {
  fila: number;
  ciudadDestino: string;
  motivoIntento: string;
  fechaIntento: string;
  idMotivoGuia: number;
}

export interface MotivoIntentoEntregaResponse {
  operacionExitosa: boolean;
  mensaje: string | null;
  errores: string[];
  resultado: MotivoIntentoEntrega;
}
