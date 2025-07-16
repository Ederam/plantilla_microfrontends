import { Component, OnInit } from '@angular/core';
import { GuiaCardComponent } from '../guia-card/guia-card.component';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';


@Component({
  selector: 'app-lista-guias',
  imports: [CommonModule, GuiaCardComponent, RouterOutlet],
  templateUrl: './lista-guias.component.html',
  styleUrls: ['./lista-guias.component.scss']
})
export class ListaGuiasComponent implements OnInit {
  guias: any[] = [];
  seleccionada = '';

  ngOnInit(): void {
    // Aquí va el fetch de guías desde MF_BusquedaGuias
    this.guias = [
      {
        numero: '7000052367001',
        estado: 'Recibimos tu envío',
        estadoClass: 'badge-info',
        origen: { fecha: '16/02/2024', ciudad: 'Bogotá', departamento: 'Cundinamarca' },
        destino: { fecha: '17/02/2024', ciudad: 'Yopal', departamento: 'Casanare' }
      },
      {
        numero: '7000052367002',
        estado: '2° intento de entrega',
        estadoClass: 'badge-warning',
        origen: { fecha: '16/02/2024', ciudad: 'Cali', departamento: 'Valle' },
        destino: { fecha: '18/02/2024', ciudad: 'Medellín', departamento: 'Antioquia' }
      },
      {
        numero: '7000052367003',
        estado: '1° intento de entrega',
        estadoClass: 'badge-warning',
        origen: { fecha: '16/02/2024', ciudad: 'Bogotá', departamento: 'Cundinamarca' },
        destino: { fecha: '18/02/2024', ciudad: 'Chiquinquirá', departamento: 'Boyacá' }
      },
      {
        numero: '7000052367004',
        estado: 'Recibido',
        estadoClass: 'badge-warning',
        origen: { fecha: '16/02/2024', ciudad: 'Bogotá', departamento: 'Cundinamarca' },
        destino: { fecha: '18/02/2024', ciudad: 'Tunja', departamento: 'Boyacá' }
      },
      {
        numero: '7000052367005',
        estado: '3° intento de entrega',
        estadoClass: 'badge-warning',
        origen: { fecha: '16/02/2024', ciudad: 'Cartagena', departamento: 'Bolivar' },
        destino: { fecha: '18/02/2024', ciudad: 'Yarumal', departamento: 'Antioquia' }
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
}
