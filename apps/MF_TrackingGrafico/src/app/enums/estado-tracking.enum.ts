export enum EstadoTracking {
  EnvioExitoso = 'Envio-Exitoso',
  PreGuia = 'Pre-Guia',
  EntregaFallida = 'Entrega-Fallida',
  EntregaOficina = 'Entrega-Oficina',
  PrimerIntento = 'Primer-Intento', // Este estado se usa para el primer intento de entrega
}
