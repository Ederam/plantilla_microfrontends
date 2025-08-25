export interface Guia {
  numeroGuia: number;
  ciudadOrigen: string;
  ciudadDestino: string;
  fechaCreacion: string;
  fechaEstimadaEntrega: string;
  fechaPreenvio: string;
  estadoGuia: string;
  emailRemitenteEnm: string;
  emailDestinatarioEnm: string;
  telefonoRemitenteEnm: string;
  telefonoDestinatarioEnm: string;
  direccionRemitenteEnm: string;
  direccionDestinatarioEnm: string;
  direccionRemitente: string  | '';
  direccionDestinatario: string | '';
  nombreRemitente: string;
  nombreDestinatario: string;
  validada: boolean;
  preenvio: boolean;
  guid: string;
  descripcionCiudadOrigen: string;
  descripcionCiudadDestino: string;
  departamentoOrigen: string;
  departamentoDestino: string;
  tipoUsuario: number;
  destinoGuia: string; 
  }
