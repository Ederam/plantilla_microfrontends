export enum TipoMensaje {
  Info    = 'info',
  Success = 'success',
  Warning = 'warning',
  Error   = 'error',
}

export interface UiMensaje {
  text:  string;
  type:  TipoMensaje;
}
