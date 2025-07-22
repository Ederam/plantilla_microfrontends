import { Component, OnInit } from '@angular/core';
import { GuiaCardComponent } from '../guia-card/guia-card.component';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosResultadoConsulta';
import { ConsultarGuiasService } from '../../../services/consultar-guias-service';
import { ResponseGuias } from '../../interfaces/response-guias.interface';
import { Guia } from '../../interfaces/guia.interface';
import { Resultado } from '../../interfaces/resultado.interface';
import { inject } from '@angular/core';
@Component({
  selector: 'app-lista-guias',
  standalone: true,
  imports: [CommonModule, GuiaCardComponent],
  templateUrl: './lista-guias.component.html',
  styleUrls: ['./lista-guias.component.scss'],
})

export class ListaGuiasComponent implements OnInit {
  guias: any[] = [];
  seleccionada = '';

  private bus = inject(MessageBusService);
  private servicio = inject(ConsultarGuiasService);

  async ngOnInit(): Promise<void> {
    const guidData = await this.bus.request<Resultado>(
      'MF_ResultadoConsulta:ready',
      []
    );

    console.log('Guid desde MF:', guidData);

    const idConsulta = guidData?.idConsulta ?? 'guid-de-prueba'; 
    console.log(idConsulta);
    // Simula o llama real según el backend esté vivo o no
    const response = await this.servicio.getGuias(idConsulta);
    console.log(response);
    /*this.guias = response. .guias.map((g: Guia) => ({
      numero: g.numeroGuia.toString(),
      estado: g.estadoGuia,
      estadoClass: this.mapearEstadoAGuardilla(g.estadoGuia),
      origen: {
        fecha: this.formatoFecha(g.fechaCreacion),
        ciudad: g.ciudadOrigen,
        departamento: this.extraerDepartamento(g.ciudadOrigen),
        direccion: g.direccionRemitenteEnm,
        remitente: g.emailRemitenteEnm,
      },
      destino: {
        fecha: this.formatoFecha(g.fechaEstimadaEntrega),
        ciudad: g.ciudadDestino,
        departamento: this.extraerDepartamento(g.ciudadDestino),
        direccion: g.direccionDestinatarioEnm,
        destinatario: g.emailDestinatarioEnm,
      },
    }));*/

    this.seleccionada = this.guias[0]?.numero ?? '';

    await this.bus.request<RespuestaDto>('MF_TrackingGrafico:guiaConsultar', {
      guia: this.seleccionada,
    });
  }

  seleccionarGuia(numero: string) {
    this.seleccionada = numero;
    this.guias = [
      this.guias.find((g) => g.numero === numero)!,
      ...this.guias.filter((g) => g.numero !== numero),
    ];
  }

  private formatoFecha(fecha: string): string {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-CO');
  }

  private extraerDepartamento(ciudadCompuesta: string): string {
    const partes = ciudadCompuesta.split('\\');
    return partes.length > 1 ? partes[1] : '';
  }

  private mapearEstadoAGuardilla(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'archivada':
        return 'bg-verde text-white';
      case '1° intento de entrega':
      case '2° intento de entrega':
      case '3° intento de entrega':
        return 'bg-ambarInicial text-[ambar]';
      default:
        return 'bg-azulInicial text-[azulInformativo]';
    }
  }
}
