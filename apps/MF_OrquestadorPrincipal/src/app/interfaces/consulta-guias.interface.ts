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
