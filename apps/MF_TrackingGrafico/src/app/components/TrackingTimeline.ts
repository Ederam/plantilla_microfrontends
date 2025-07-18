import { Component,Input, OnInit, inject, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrackingService } from '../services/tracking.service';

interface Etapa {
  titulo: string;
  fecha: string;
  color: string;
}

export interface TrackingResultado {
  estado: string;
  porIniciar: string | null;
  recibimosTuEnvio: string | null;
  bodegaOrigen: string | null;
  viajando: string | null;
  bodegaDestino: string | null;
  primerIntento: string | null;
  reclamarOficina: string | null;
  entregado: string | null;
}

export interface TrackingResponse {
  operacionExitosa: boolean;
  mensaje: string | null;
  errores: string[];
  resultado: TrackingResultado;
}

@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './TrackingTimeline.html', // 👈 Usamos template externo
  styleUrl: './TrackingTimeline.css',
})
export class TrackingTimeline implements OnInit {
  //Ajuste utilizando el servicio
  numeroGuia = '1003';
  estado = '';
  //etapas: Etapa[] = [];
  //ultimaEtapaConFechaIndex = 0;

  // @Input() estado = 'Envio-Exitoso'; // Valor por defecto 
  @Input() estado_Old = 'Pre-Guia'; // Valor por defecto 
  // @Input() estado = 'Entrega-Fallida'; // Valor por defecto 
  // @Input() estado = 'Entrega-Oficina'; // Valor por defecto 
  etapas_Old: { etapa: string; fecha: string }[] = [];
  etapas: Etapa[] = [];
  ultimaEtapaConFechaIndex = 0;


  private trackingService = inject(TrackingService);

  ngOnInit(): void {
    //this.trackingService.obtenerTracking(this.numeroGuia).subscribe((data) => {
    this.trackingService.obtenerTracking(this.numeroGuia)
      .subscribe({
        next: (response) => {
          if (response.operacionExitosa && response.resultado) {
            const result = response.resultado;
            this.estado = result.estado; // guarda el estado recibido

            // Mapear etapas según el estado
            const estadoEtapasOrden: Record<string, (keyof TrackingResultado)[]> = {
              'Envio-Exitoso': ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregado'],
              'Pre-Guia': ['porIniciar', 'recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'entregado'],
              'Entrega-Fallida': ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'primerIntento'],
              'Entrega-Oficina': ['recibimosTuEnvio', 'bodegaOrigen', 'viajando', 'bodegaDestino', 'reclamarOficina']
            };

            const colores = ['#0d6efd', '#6f42c1', '#ffc107', '#20c997', '#198754', '#dc3545'];
            const orden = estadoEtapasOrden[this.estado] || [];

            // Transformar etapas
            this.etapas = orden.map((clave, i) => ({
              titulo: this.getEtiqueta(clave),
              fecha: result[clave] ?? 'Pendiente',
              color: colores[i % colores.length]
            }));

            // Obtener índice de la última etapa con fecha válida
            this.ultimaEtapaConFechaIndex = this.etapas.reduce(
              (ultimo, etapa, i) => etapa.fecha !== 'Pendiente' ? i : ultimo,
              0
            );

          } else {
            console.error('Error en la respuesta:', response.mensaje || response.errores);
          }
        },
        error: (err) => {
          console.error('Error HTTP:', err);
        }
      });


    /*
    this.trackingService.obtenerTracking(this.numeroGuia).subscribe((data) => {
      //this.estado = data.estado;
      //this.estado = data.resultado.estado;
      console.log('Estado del envío:', this.estado);
      // const colores = ['#0d6efd', '#6f42c1', '#ffc107', '#20c997', '#198754', '#dc3545'];
      // this.etapas = data.etapas.map((etapa: any, i: number) => ({
      //   ...etapa,
      //   color: colores[i % colores.length]
      // }));

      // Encontrar la última etapa con fecha
      let lastFecha = '';
      for (let i = this.etapas.length - 1; i >= 0; i--) {
        if (this.etapas[i].fecha) {
          lastFecha = this.etapas[i].fecha;
          this.ultimaEtapaConFechaIndex = i;
          break;
        }
      }
    });*/
  }
  
  ngOnInit_old(): void {
    if (this.estado) {
      this.cargarEtapas(this.estado);
    }
  }

  cargarEtapas(estado: string) {
    this.trackingService.getDatosSeguimiento(estado).subscribe(data => {
      if (!data) return;

      const estadoEtapasOrden: Record<string, string[]> = {
        'Envio-Exitoso': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'Entregado'],
        'Pre-Guia': ['PorIniciar', 'RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'Entregado'],
        'Entrega-Fallida': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'PrimerIntento'],
        'Entrega-Oficina': ['RecibimosTuEnvio', 'BodegaOrigen', 'Viajando', 'BodegaDestino', 'ReclamarOficina']
      };

      const colores = ['#0d6efd', '#6f42c1', '#ffc107', '#20c997', '#198754', '#dc3545'];

      const orden = estadoEtapasOrden[data.Estado] || [];
      this.etapas = orden.map((clave, i) => ({
        titulo: this.normalizarTitulo(clave),
        fecha: data[clave] || 'Pendiente',
        color: colores[i % colores.length]
      }));
      this.ultimaEtapaConFechaIndex = this.etapas.reduce((ultimo, etapa, i) =>
        etapa.fecha && etapa.fecha !== 'Pendiente' ? i : ultimo
      , 0);
      

    });
  }

  private normalizarTitulo(etapa: string): string {
    return etapa
      .replace(/([A-Z])/g, ' $1') // separa palabras compuestas
      .replace(/^./, t => t.toUpperCase())
      .trim();
  }


  getEtiqueta(etapa: keyof TrackingResultado): string {
  const etiquetas: Record<string, string> = {
    porIniciar: 'Por iniciar',
    recibimosTuEnvio: 'Recibimos tu envío',
    bodegaOrigen: 'Bodega de origen',
    viajando: 'En tránsito',
    bodegaDestino: 'Bodega de destino',
    entregado: 'Entregado',
    primerIntento: 'Primer intento de entrega',
    reclamarOficina: 'Disponible para recoger'
  };
  return etiquetas[etapa] || etapa;
}


  getEtiqueta_old(etapa: string): string {
    const etiquetas: Record<string, string> = {
      PorIniciar: 'Por iniciar',
      RecibimosTuEnvio: 'Recibimos tu envío',
      BodegaOrigen: 'Bodega de origen',
      Viajando: 'En tránsito',
      BodegaDestino: 'Bodega de destino',
      Entregado: 'Entregado',
      PrimerIntento: 'Primer intento de entrega',
      ReclamarOficina: 'Disponible para recoger'
    };
    return etiquetas[etapa] || etapa;
  }

}

