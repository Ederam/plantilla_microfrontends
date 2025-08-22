export interface ResultadoDevueltoRemitente {
    estado: string;
    porIniciar: string | null;
    recibimosTuEnvio: string | null;
    bodegaOrigen: string | null;
    viajando: string | null;
    bodegaDestino: string | null;
    enCaminoHaciaTi: string | null;
    primerIntento: string | null;
    segundoIntento: string | null;
    reclamarOficina: string | null;
    entregado: string | null;
    entregaEstimada: string | null;
    devueltoRemitente: string | null;
}