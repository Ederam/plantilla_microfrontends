import { Component, OnInit } from '@angular/core';
import { GuiaCardComponent } from '../guia-card/guia-card.component';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../modelos/modelosResultadoConsulta';


@Component({
  selector: 'app-lista-guias',
  imports: [CommonModule, GuiaCardComponent],
  templateUrl: './lista-guias.component.html',
  styleUrls: ['./lista-guias.component.scss']
})
export class ListaGuiasComponent implements OnInit {
  constructor(private bus: MessageBusService) { }
  
  guias: any[] = [];
  seleccionada = '';

  ngOnInit(): void {
    this.obtenerGUID();
    // Aquí va el fetch de guías desde MF_BusquedaGuias
    this.guias = [
      {
        numero: '7000052367001',
        estado: 'Recibimos tu envío',
        estadoClass: 'bg-azulInicial text-[azulInformativo] badge py-[6px] px-[24px]',
        origen: { fecha: '16/02/2024', ciudad: 'Bogotá', departamento: 'Cundinamarca', direccion: 'Av. El Dorado #69-76 Torre1', remitente: 'Camilo Andrés Romero'},
        destino: { fecha: '17/02/2024', ciudad: 'Yopal', departamento: 'Casanare', direccion: 'Av. El Dorado #69-76 Torre1', destinatario: 'Katherine Andrea Mosquera' }
      },
      {
        numero: '7000052367002',
        estado: '2° intento de entrega',
        estadoClass: 'bg-ambarInicial text-[ambar]',
        origen: { fecha: '16/02/2024', ciudad: 'Cali', departamento: 'Valle', direccion: 'Av. El Dorado #69-76 Torre1', remitente: 'Andrea Medina Roldán' },
        destino: { fecha: '18/02/2024', ciudad: 'Medellín', departamento: 'Antioquia', direccion: 'Av. El Dorado #69-76 Torre1', destinatario: 'Jorge Andrés Medina'}
      },
      {
        numero: '7000052367003',
        estado: '1° intento de entrega',
        estadoClass: 'bg-ambarInicial text-[ambar]',
        origen: { fecha: '16/02/2024', ciudad: 'Bogotá', departamento: 'Cundinamarca', direccion: 'Av. El Dorado #69-76 Torre1', remitente: 'Maynard James Keenan' },
        destino: { fecha: '18/02/2024', ciudad: 'Chiquinquirá', departamento: 'Boyacá', direccion: 'Av. El Dorado #69-76 Torre1', destinatario: 'Zack Wilde'}
      },
      {
        numero: '7000052367004',
        estado: 'Recibido',
        estadoClass: 'bg-ambarInicial text-[ambar]',
        origen: { fecha: '16/02/2024', ciudad: 'Bogotá', departamento: 'Cundinamarca', direccion: 'Av. El Dorado #69-76 Torre1', remitente: 'Pablo Pérez Muñóz'},
        destino: { fecha: '18/02/2024', ciudad: 'Tunja', departamento: 'Boyacá', direccion: 'Av. El Dorado #69-76 Torre1', destinatario: 'José López' }
      },
      {
        numero: '7000052367005',
        estado: '3° intento de entrega',
        estadoClass: 'bg-ambarInicial text-[ambar]',
        origen: { fecha: '16/02/2024', ciudad: 'Cartagena', departamento: 'Bolivar', direccion: 'Av. El Dorado #69-76 Torre1', remitente: 'Diana Rodríguez'},
        destino: { fecha: '18/02/2024', ciudad: 'Yarumal', departamento: 'Antioquia', direccion: 'Av. El Dorado #69-76 Torre1', destinatario: 'Henry Cavill'}
      },
      // Añade más hasta 5
    ];

    this.seleccionada = this.guias[0]?.numero;
  }

  seleccionarGuia(numero: string) {
    this.seleccionada = numero;
    // Reordenar
    this.guias = [
      this.guias.find(g => g.numero === numero)!,
      ...this.guias.filter(g => g.numero !== numero)
    ];
  }
  private async obtenerGUID(): Promise<void> {

    const Guid = await this.bus.request<RespuestaDto>('MF_ResultadoConsulta:ready', []);
    
                    /*Favor quitar los console.log ya que son informativos*/
    console.log("Guid desde MF: ", Guid);

    /*Se debe procesar la informacion de la GUID y traer la guia a mostrar*/
    const guiaMostrar = "700007002581"; // Aquí deberías asignar la guía que quieres mostrar basada en el GUID recibido

    await this.bus.request<RespuestaDto>('MF_TrackingGrafico:guiaConsultar', {'guia': guiaMostrar});
  }
}
