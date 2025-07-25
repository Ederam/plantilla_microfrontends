export interface ValidarOtpResponse {
  operacionExitosa: boolean;
  mensaje: string;
  errores: any[];
  resultado: {
    validacionExitosa: boolean;
    mensaje: string;
  };
}