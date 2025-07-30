export interface SeleccionConfig {
  VerContenedor: boolean;
  VerCambioDireccion: boolean;
  VerEntregaVecino: boolean;
  VerNuevoIntentoEntrega: boolean;
  VerRechazo: boolean;
  TituloModal: string;
}

export enum TITULOS_MODAL {
  CAMBIO_DIRECCION = 'Ingresa la nueva dirección',
  ENTREGA_VECINO = 'Ingresa la dirección de tu vecino para la entrega',
  RECHAZO_ENVIO = 'Elige una opción para rechazar tu envío',
}
