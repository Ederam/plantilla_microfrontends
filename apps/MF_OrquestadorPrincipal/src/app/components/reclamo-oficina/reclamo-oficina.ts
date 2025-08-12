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
  styleUrl: './reclamo-oficina.scss',
})
export class ReclamoOficina implements OnInit {
  private reclamoService = inject(ReclamoOficinaService);
  private bus = inject(MessageBusService);

  mostrarImanges = false;
  dataEntrega: ResultadoEntregaOficina | null = null;
  idConsulta!: string;
  guia = '';

  async ngOnInit(): Promise<void> {
    // Obtenemos el GUID inicial
    const guidData = await this.bus.request<Resultado>(
      'MF_ResultadoConsulta:ready',
      []
    );
    this.idConsulta = guidData.GUID;

    // Handler para recibir guía desde el orquestador
    this.bus.handle('Reclamo-Oficina:validEstGuia', async (payload: any) => {
      console.log("payload: ", payload);
      const numeroGuia = payload?.data?.guia ?? payload?.guia; 
      if (numeroGuia) {
        this.guia = String(numeroGuia);                         
        this.cargarDataEntrega(this.guia);
      }
      return { success: true };
    });

    // 👉 ADD: handler alterno por si te envían por este canal
    this.bus.handle('MF_ValidacionID:validEstGuia', async (payload: any) => {
      const numeroGuia = payload?.data?.guia ?? payload?.guia;
      if (numeroGuia) {
        this.guia = String(numeroGuia);
        this.cargarDataEntrega(this.guia);
      }
      return { success: true };
    });

    // Carga por defecto si solo hay una guía
    this.reclamoService.obtenerGuiasPorConsulta(this.idConsulta).subscribe({
      next: (resGuias: RespuestaConsultaGuias) => {
        if (!resGuias.operacionExitosa || !resGuias.resultado.guias.length) {
          console.warn(
            'No se encontraron guías para la consulta:',
            this.idConsulta
          );
          return;
        }

        // Si aún no hay guía seleccionada (por bus), usa la primera
        if (!this.guia) {
          this.guia = resGuias.resultado.guias[0].numeroGuia.toString();
          this.cargarDataEntrega(this.guia);
        }
      },
      error: (err) => {
        console.error('Error obteniendo guías por consulta:', err);
      },
    });
  }

  private cargarDataEntrega(numeroGuia: string): void {
    this.reclamoService.obtenerInfoEntrega(numeroGuia).subscribe({
      next: (res) => {
        if (res.operacionExitosa) {
          this.dataEntrega = res.resultado;
          console.log('Info de entrega actualizada:', this.dataEntrega);
        } else {
          console.warn('Respuesta no exitosa:', res.mensaje);
        }
      },
      error: (err) => {
        console.error('Error consultando oficina:', err);
      },
    });
  }

  obtenerFechaNota(): string {
    const nota = this.dataEntrega?.nota ?? '';
    const match = nota.match(/(\d{2}\/\d{2}\/\d{4})/);
    return match ? match[0] : '';
  }

  verImagen() {
    this.mostrarImanges = !this.mostrarImanges;
  }
}
