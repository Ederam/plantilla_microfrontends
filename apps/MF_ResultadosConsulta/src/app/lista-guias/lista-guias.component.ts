import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GuiaCardComponent } from '../guia-card/guia-card.component';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosResultadoConsulta';
import { ConsultarGuiasService } from '../services/consultar-guias-service';
import { Resultado } from 'shared/src/lib/interfaces/resultado.interface';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-lista-guias',
  standalone: true,
  imports: [CommonModule, GuiaCardComponent],
  templateUrl: './lista-guias.component.html',
  styleUrls: ['./lista-guias.component.scss'],
})
export class ListaGuiasComponent implements OnInit {
  constructor(private router: Router) {}

  guias: any[] = [];
  seleccionada = '';
  guidData: Resultado | undefined;
  private bus = inject(MessageBusService);
  private servicio = inject(ConsultarGuiasService);

  async ngOnInit(): Promise<void> {
    this.guidData = await this.bus.request<Resultado>(
      'MF_ResultadoConsulta:ready',
      []
    );
    this.servicio
      .getGuias(this.guidData.GUID)
      .pipe(
        catchError((err) => {
          return of(null);
        })
      )
      .subscribe({
        next: (resp) => {
          if (resp && resp.resultado && resp.resultado.guias) {
            this.guias = resp.resultado.guias.map((g) => ({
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
            }));

            this.seleccionada = this.guias[0]?.numero ?? '';
            this.seleccionarGuia(
              this.seleccionada,
              this.guias[0]?.estado ?? ''
            );
            this.emitirGuiaTracking(this.seleccionada);
          } else {
            this.bus.request<RespuestaDto>(
              'MF_Orquestador:irInicio',
              {}
            );
          }
        },
        error: (err) => console.error('Error cargando guías:', err),
      });
  }
  async emitirGuiaTracking(guia: string) {
    await this.bus.request<RespuestaDto>('MF_TrackingGrafico:guiaConsultar', {
      guia: guia,
    });
  }
  async verPantallaNueva(pantalla: number, guia: string) {
    const objEnviar: { guia: string } = {
      guia: guia,
    };
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      {
        accion:
          pantalla == 1
            ? 'Entrega-Fallida'
            : pantalla == 2
            ? 'Reclamo-Oficina'
            : '',
        data: objEnviar,
      }
    );
  }
  async cerrarModal() {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '', data: [] }
    );
  }
  seleccionarGuia(numero: string, estado: string): void {
    this.seleccionada = numero;
    if (estado.toLowerCase() == 'intento de entrega') {
      this.verPantallaNueva(1, numero);
    } else if (estado.toLowerCase() == 'reclame en oficina') {
      this.verPantallaNueva(2, numero);
    } else {
      this.cerrarModal();
    }
    this.emitirGuiaTracking(this.seleccionada);
    this.guias = [
      this.guias.find((g) => g.numero === numero)!,
      ...this.guias.filter((g) => g.numero !== numero),
    ];
  }

  formatoFecha(fecha: string): string {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  extraerDepartamento(ciudad: string): string {
    if (!ciudad) return '';
    const partes = ciudad.split('\\');
    return partes.length >= 2 ? partes[1] : '';
  }

  mapearEstadoAGuardilla(estado: string): string {
    console.log('Estado:', estado);
    switch (estado.toLowerCase()) {
      case 'recibimos tu envío':
        return 'bg-azulInicial text-azulInformativo';
      case '1º intento de entrega':
        return 'bg-ambarInicial text-ambar';
      case '2º intento de entrega':
        return 'bg-ambarInicial text-ambar';
      case '3º intento de entrega':
        return 'bg-ambarInicial text-ambar';
      case 'devuelto a remitente':
        return 'bg-rojoInicial text-rojo';
      case 'reparto':
        return 'bg-azulInicial text-azulInformativo';
      case 'archivada':
        return 'bg-azulInicial text-azulInformativo';
      case 'viajando':
        return 'bg-azulInicial text-azulInformativo';
      case 'bodega de destino':
        return 'bg-azulInicial text-azulInformativo';
      case 'entregado':
        return 'bg-verdeInicial text-verde';
      case 'entrega fallida':
        return 'bg-rojoInicial text-rojo';
      case 'reclame en oficina':
        return 'bg-azulInicial text-azulInformativo';
      default:
        return 'bg-gray-200 text-gray-700';
    }
  }
}
