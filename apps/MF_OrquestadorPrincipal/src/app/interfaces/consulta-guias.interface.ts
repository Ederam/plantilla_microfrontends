export interface GuiaResultado {
  numeroGuia: string | number;
  // puedes agregar más campos si los necesitas
}

export interface RespuestaConsultaGuias {
  operacionExitosa: boolean;
  mensaje: string | null;
  resultado: {
    idConsulta: string;
    guias: GuiaResultado[];
  };
}

export interface RespuestaGenerarEtiqueta {
  operacionExitosa: boolean;
  mensaje: string | null;
  errores: string[] | null;
  resultado: {
    idConsulta: string;
    etiquetaGuia: string; // Base64 de la etiqueta generada
  };
}