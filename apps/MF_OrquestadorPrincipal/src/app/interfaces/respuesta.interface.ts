export interface Respuesta<T> {
  operacionExitosa: boolean;
  mensaje: string | null;
  errores: any[];
  resultado: T | null;
}