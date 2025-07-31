import { ResultadoEntregaOficina } from "./resultado-entrega-oficina.interface";

export interface RespuestaEntrega {
  operacionExitosa: boolean;
  mensaje: string | null;
  errores: any[];
  resultado: ResultadoEntregaOficina | null;
}