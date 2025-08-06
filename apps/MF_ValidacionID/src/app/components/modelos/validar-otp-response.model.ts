import { ValidarOtpError } from "./validar-otp-error.model";

export interface ValidarOtpResponse {
  operacionExitosa: boolean;
  mensaje: string;
  errores: ValidarOtpError[];
  resultado: {
    validacionExitosa: boolean;
    mensaje: string;
  };
}