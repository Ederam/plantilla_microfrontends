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

    console.log('Guid desde MF:', guidData.GUID);

   this.servicio.getGuias(guidData.GUID).subscribe({
      next: (resp) => {

        console.log(resp)
        this.guias = resp.resultado.guias.map((g) => ({
          numero: g.numeroGuia,
          estado: g.estadoGuia,
          estadoClass: 'badge-info', // aquí podrías mapear dinámicamente
          origen: {
            fecha: g.fechaCreacion,
            ciudad: g.ciudadOrigen,
            direccion: g.direccionRemitenteEnm,
            remitente: g.emailRemitenteEnm,
          },
          destino: {
            fecha: g.fechaEstimadaEntrega,
            ciudad: g.ciudadDestino,
            direccion: g.direccionDestinatarioEnm,
            destinatario: g.emailDestinatarioEnm,
          }
        }));
        this.seleccionada = this.guias[0]?.numero;
      },
      error: (err) => console.error('Error cargando guías:', err)
    });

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
}
