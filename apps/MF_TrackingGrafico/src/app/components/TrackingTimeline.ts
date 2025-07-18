import { Component,Input, OnInit, inject, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrackingService } from '../services/tracking.service';
import { MessageBusService } from '@sigue-tu-envio/event-bus';

interface Etapa {
  titulo: string;
  fecha: string;
  color: string;
}
@Component({
  selector: 'app-tracking-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './TrackingTimeline.html', // 👈 Usamos template externo
  styleUrl: './TrackingTimeline.css',
})
export class TrackingTimeline implements OnInit {
  
  // @Input() estado = 'Envio-Exitoso'; // Valor por defecto 
  @Input() estado = 'Pre-Guia'; // Valor por defecto 
  // @Input() estado = 'Entrega-Fallida'; // Valor por defecto 
  // @Input() estado = 'Entrega-Oficina'; // Valor por defecto 
  etapas_Old: { etapa: string; fecha: string }[] = [];
  etapas: Etapa[] = [];
  ultimaEtapaConFechaIndex = 0;


  private trackingService = inject(TrackingService);
  private guiaRecibida :string = "";

  constructor(private bus: MessageBusService) {}
  ngOnInit(): void {
    /*Obtiene la gua que viene del tracking */

    this.bus.handle('MF_TrackingGrafico:guiaConsultar', async (payload) => {
      this.guiaRecibida =  (payload as any).guia;

                    /*Favor quitar los console.log ya que son informativos*/
      console.log("this.guiaRecibida: ", this.guiaRecibida);
    });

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


  

  getEtiqueta(etapa: string): string {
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

