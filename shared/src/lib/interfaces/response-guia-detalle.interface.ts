import { GuiaDetalle } from "./guia-detalle.interface";

export interface ResponseGuiasDetalle {
  operacionExitosa: boolean;
  mensaje: string;
  errores: any;
  resultado: GuiaDetalle;
  statusCode: number;
}