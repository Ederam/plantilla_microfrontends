// 📂 entrega-fallida.model.ts
export interface ApiResponse<T> {
  operacionExitosa: boolean;
  mensaje: string | null;
  errores: string[];
  resultado: T;
}

// export interface EvidenciaEntrega {
//   vodNumeroEvidencia: number;
//   vodDescripcionTipoEvidenciaDevolucion: string;
//   vodFechaGrabacion: string; // Fecha en ISO
//   arvRutaArchivo: string;    // Ruta compartida Windows
// }

export interface EvidenciaEntrega {
  vodNumeroEvidencia: number;
  vodDescripcionTipoEvidenciaDevolucion: string;
  vodFechaGrabacion: string; // Fecha en ISO
  arvRutaArchivo: string;    // Ruta compartida Windows

  // Nuevos campos esperados desde el backend
  destino: string;
  origen: string;
  fechaEstimadaEntrega: string;
  fechaCreacionGuia: string;
}


// export interface DetalleEntregaFallida {
//   guia: string;
//   destino: string;
//   motivo: string;
//   fechaIntento: string;
//   hora: string;
//   evidenciaUrl: string;
// }

export interface DetalleEntregaFallida {
  guia: string;
  destino: string;
  motivo: string;
  fechaIntento: string;
  hora: string;
  evidenciaUrl: string;

  // Nuevos campos derivados
  origen: string;
  fechaEstimada: string;
  fechaCreacion: string;
}

