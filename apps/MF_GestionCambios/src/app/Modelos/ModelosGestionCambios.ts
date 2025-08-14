export interface SeleccionConfig {
  VerContenedor: boolean;
  VerCambioDireccion: boolean;
  VerEntregaVecino: boolean;
  VerNuevoIntentoEntrega: boolean;
  VerRechazo: boolean;
  TituloModal: string;
}

export interface TipoDireccionConfig {
  mostrarInput: boolean;
  textoLabel: string;
}

export enum TITULOS_MODAL {
  CAMBIO_DIRECCION = 'Ingresa la nueva dirección',
  ENTREGA_VECINO = 'Ingresa la dirección de tu vecino para la entrega',
  RECHAZO_ENVIO = 'Elige una opción para rechazar tu envío',
}

export class RespuestaDto<T = any> {
  constructor(
    public operacionExitosa: boolean,
    public mensaje: string,
    public errores: string[] = [],
    public resultado: T | null = null
  ) {}
}

export interface OpcionAccion {
  idTipo: number;
  descripcion: string;
  claveHabilitacion: string;
  habilitacion: boolean;
}

export interface TipoDireccion {
  idTipoDireccion: number;
  descripcion: string;
  abreviaturaDireccion: string;
}

export interface CambioDireccionPayload {
  Guid: string;
  NumeroGuia: string;
  TratamientoDatos: string;
  TipoDireccion: string;
  NumeroTipoDireccion: string;
  Orientacion: string;
  Numero: string;
  Complemento?: string;
  Barrio?: string;
}
