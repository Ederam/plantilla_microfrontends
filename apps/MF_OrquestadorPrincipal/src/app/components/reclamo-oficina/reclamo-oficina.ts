import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ReclamoOficinaService } from '../../Services/reclamo-oficina-service';
import { ResultadoEntregaOficina } from '../../interfaces/resultado-entrega-oficina.interface';
import { RespuestaConsultaGuias } from '../../interfaces/consulta-guias.interface';
import { MessageBusService } from '@sigue-tu-envio/event-bus'; 
import { Resultado } from 'shared/src/lib/interfaces/resultado.interface';

@Component({
  selector: 'mi-org-reclamo-oficina',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reclamo-oficina.html',
  styleUrl: './reclamo-oficina.scss'
})
export class ReclamoOficina implements OnInit {
  private reclamoService = inject(ReclamoOficinaService);
  private bus = inject(MessageBusService);
  mostrarImanges = false;
  dataEntrega: ResultadoEntregaOficina | null = null;
  idConsulta!: string;
  guia!: string;

  async ngOnInit(): Promise<void> {
    const guidData = await this.bus.request<Resultado>('MF_ResultadoConsulta:ready', []);
    this.idConsulta = guidData.GUID;
    console.log('ID Consulta recibido vía bus:', this.idConsulta);

    this.reclamoService.obtenerGuiasPorConsulta(this.idConsulta).subscribe({
      next: (resGuias: RespuestaConsultaGuias) => {
        if (!resGuias.operacionExitosa || !resGuias.resultado.guias.length) {
          console.warn('No se encontraron guías para la consulta:', this.idConsulta);
          return;
        }

        const numeroGuia = resGuias.resultado.guias[0].numeroGuia;
        this.guia = numeroGuia.toString();
        console.log('Número de guía a consultar:', this.guia);

        this.reclamoService.obtenerInfoEntrega(this.guia).subscribe({
          next: (res) => {
            if (res.operacionExitosa) {
              this.dataEntrega = res.resultado;
              console.log('Info de entrega:', this.dataEntrega);
            } else {
              console.warn('Respuesta no exitosa:', res.mensaje);
            }
          },
          error: (err) => {
            console.error('Error consultando oficina:', err);
          },
        });
      },
      error: (err) => {
        console.error('Error obteniendo guías por consulta:', err);
      },
    });
  }

    obtenerFechaNota(): string {
    const nota = this.dataEntrega?.nota ?? '';
    const match = nota.match(/(\d{2}\/\d{2}\/\d{4})/);
    return match ? match[0] : '';
  }
  
  verImagen(){
    this.mostrarImanges = !this.mostrarImanges;
  }
}