import { EstadoTracking } from '../enums/estado-tracking.enum';
import { EtapaEstado } from '../enums/etapa.enum';
import { Etapa, TrackingResultado } from '../interfaces/tracking.interfaces';

type EtapaKey = keyof EtapaEstado;

//export const TRACKING_ETAPAS_MAP: Record<EstadoTracking, { key: keyof Etapa, estado: EtapaEstado, titulo: string, color: string }[]> = {
export const TRACKING_ETAPAS_MAP: Record<EstadoTracking, { key: keyof TrackingResultado, estado: EtapaEstado, titulo: string, color: string, icono?: string, claseCss?: string  }[]> = {

  [EstadoTracking.EnvioExitoso]: [
    { key: 'recibimosTuEnvio', estado: EtapaEstado.Recibido, titulo: 'Recibimos tu envío', color: 'verde' },
    { key: 'bodegaOrigen', estado: EtapaEstado.BodegaOrigen, titulo: 'Bodega de origen', color: 'verde' },
    { key: 'viajando', estado: EtapaEstado.Transito, titulo: 'Viajando', color: 'verde' },
    { key: 'bodegaDestino', estado: EtapaEstado.BodegaDestino, titulo: 'Bodega de destino', color: 'verde' },
    { key: 'enCaminoHaciaTi', estado: EtapaEstado.Transito, titulo: 'En camino hacia ti', color: 'gris' },// corresponde al segundo viajando, se debe verificar el tema de la fecha
    { key: 'entregado', estado: EtapaEstado.Entregado, titulo: 'Entregado', color: 'verde' },
  ],
  [EstadoTracking.PreGuia]: [
    { key: 'porIniciar', estado: EtapaEstado.PorIniciar, titulo: 'Por iniciar', color: 'gris' },
    { key: 'recibimosTuEnvio', estado: EtapaEstado.Recibido, titulo: 'Recibimos tu envío', color: 'gris' },
    { key: 'bodegaOrigen', estado: EtapaEstado.BodegaOrigen, titulo: 'Bodega de origen', color: 'gris' },
  ],
  [EstadoTracking.EntregaFallida]: [
    { key: 'primerIntento', estado: EtapaEstado.PrimerIntento, titulo: 'Intento fallido', color: 'rojo' },
    { key: 'reclamarOficina', estado: EtapaEstado.Oficina, titulo: 'Reclamar en oficina', color: 'rojo' },
  ],
  [EstadoTracking.EntregaOficina]: [
    { key: 'recibimosTuEnvio', estado: EtapaEstado.Recibido, titulo: 'Recibimos tu envío', color: 'verde' },
    { key: 'bodegaOrigen', estado: EtapaEstado.BodegaOrigen, titulo: 'Bodega de origen', color: 'verde' },
    { key: 'viajando', estado: EtapaEstado.Transito, titulo: 'Viajando', color: 'verde' },
    { key: 'bodegaDestino', estado: EtapaEstado.BodegaDestino, titulo: 'Bodega de destino', color: 'verde' },        
    { key: 'enCaminoHaciaTi', estado: EtapaEstado.Transito, titulo: 'En camino hacia ti', color: 'gris' },// corresponde al segundo viajando, se debe verificar el tema de la fecha
    { key: 'reclamarOficina', estado: EtapaEstado.Oficina, titulo: 'Reclamar en oficina', color: 'naranja' },
  ],
  [EstadoTracking.EnCurso]: [
    { key: 'porIniciar', estado: EtapaEstado.PorIniciar, titulo: 'Por iniciar', color: 'gris' },
    { key: 'recibimosTuEnvio', estado: EtapaEstado.Recibido, titulo: 'Recibimos tu envío', color: 'gris' },
    { key: 'bodegaOrigen', estado: EtapaEstado.BodegaOrigen, titulo: 'Bodega de origen', color: 'gris' },
    { key: 'viajando', estado: EtapaEstado.Transito, titulo: 'Viajando', color: 'gris' },
    { key: 'bodegaDestino', estado: EtapaEstado.BodegaDestino, titulo: 'Bodega de destino', color: 'gris' },    
    { key: 'enCaminoHaciaTi', estado: EtapaEstado.Transito, titulo: 'En camino hacia ti', color: 'gris' },// corresponde al segundo viajando, se debe verificar el tema de la fecha
    { key: 'entregaEstimada', estado: EtapaEstado.Entregado, titulo: 'Entrega estimada', color: 'gris' },
  ],
  [EstadoTracking.PrimerIntento]: [
    //'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'primerIntento'
    { key: 'recibimosTuEnvio', estado: EtapaEstado.Recibido, titulo: 'Recibimos tu envío', color: 'verde' },
    { key: 'bodegaOrigen', estado: EtapaEstado.BodegaOrigen, titulo: 'Bodega de origen', color: 'verde' },
    { key: 'viajando', estado: EtapaEstado.Transito, titulo: 'Viajando', color: 'verde' },
    { key: 'bodegaDestino', estado: EtapaEstado.BodegaDestino, titulo: 'Bodega de destino', color: 'verde' },  
    { key: 'enCaminoHaciaTi', estado: EtapaEstado.Transito, titulo: 'En camino hacia ti', color: 'gris' },// corresponde al segundo viajando, se debe verificar el tema de la fecha  
    { key: 'primerIntento', estado: EtapaEstado.PrimerIntento, titulo: '1° intento entrega', color: 'naranja' },    
  ],
  [EstadoTracking.SegundoIntento]: [
    { key: 'primerIntento', estado: EtapaEstado.SegundoIntento, titulo: 'Segundo intento', color: 'naranja' },
    { key: 'reclamarOficina', estado: EtapaEstado.Oficina, titulo: 'Reclamar en oficina', color: 'naranja' },
  ],
  [EstadoTracking.DevueltoRemitente]: [
    { key: 'recibimosTuEnvio', estado: EtapaEstado.Recibido, titulo: 'Recibimos tu envío', color: 'verde' },
    { key: 'bodegaOrigen', estado: EtapaEstado.BodegaOrigen, titulo: 'Bodega de origen', color: 'verde' },
    { key: 'viajando', estado: EtapaEstado.Transito, titulo: 'Viajando', color: 'verde' },
    { key: 'bodegaDestino', estado: EtapaEstado.BodegaDestino, titulo: 'Bodega de destino', color: 'verde' }, 
    { key: 'viajando', estado: EtapaEstado.Transito, titulo: 'En camino hacia ti', color: 'gris' },// corresponde al segundo viajando, se debe verificar el tema de la fecha   
    { key: 'devueltoRemitente', estado: EtapaEstado.DevueltoRemitente, titulo: 'Devuelto al remitente', color: 'rojo' , icono: 'X',  claseCss: 'etapa-alerta' },    
  ],
  // [EstadoTracking.ReclamarOficina]: [
  //   { key: 'recibimosTuEnvio', estado: EtapaEstado.Recibido, titulo: 'Recibimos tu envío', color: 'verde' },
  //   { key: 'bodegaOrigen', estado: EtapaEstado.BodegaOrigen, titulo: 'Bodega de origen', color: 'verde' },
  //   { key: 'viajando', estado: EtapaEstado.Transito, titulo: 'Viajando', color: 'verde' },
  //   { key: 'bodegaDestino', estado: EtapaEstado.BodegaDestino, titulo: 'Bodega de destino', color: 'verde' },        
  //   { key: 'reclamarOficina', estado: EtapaEstado.Oficina, titulo: 'Reclamar en oficina', color: 'naranja' },
  // ],    
  // Agregar nuevos estados aquí fácilmente
};
