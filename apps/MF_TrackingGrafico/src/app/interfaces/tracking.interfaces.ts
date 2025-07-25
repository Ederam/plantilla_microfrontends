export interface Etapa {
  titulo: string;
  fecha: string;
  color: string;
}

export interface TrackingResultado {
  estado: string;
  porIniciar: string | null;
  recibimosTuEnvio: string | null;
  bodegaOrigen: string | null;
  viajando: string | null;
  bodegaDestino: string | null;
  viajando2: string | null;
  primerIntento: string | null;
  reclamarOficina: string | null;
  entregado: string | null;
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