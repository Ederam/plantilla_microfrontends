import { Resultado } from "./resultado.interface";

export interface ResponseGuias {
  operacionExitosa: boolean;
  mensaje: string;
  errores: any;
  resultado: Resultado;
}