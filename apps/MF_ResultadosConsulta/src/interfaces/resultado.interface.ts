import { Guia } from "./guia.interface";

export interface Resultado {
  idConsulta: string;
  guias: Guia[];
}