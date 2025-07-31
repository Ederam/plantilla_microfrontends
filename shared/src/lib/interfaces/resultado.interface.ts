import { Guia } from "./guia.interface";

export interface Resultado {
  GUID: string;
  guias: Guia[];
}