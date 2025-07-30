import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { ReclamoOficinaService } from '../../Services/reclamo-oficina-service';
import { ResultadoEntregaOficina } from '../../interfaces/resultado-entrega-oficina.interface';

@Component({
  selector: 'mi-org-reclamo-oficina',
  imports: [CommonModule],
  templateUrl: './reclamo-oficina.html',
})
export class ReclamoOficina implements OnInit {
  @Input() guia = 'guia de prueba';
  @Input() fechaReclamo = ' fecha de prueba';
  
  dataEntrega: ResultadoEntregaOficina | null = null;

  reclamoService = inject(ReclamoOficinaService);

  // evidenciaUrl = 'assets/img/foto-evidencia.png'; // Usa una imagen de prueba o real
  // motivo =
  //   'Intentamos entregar pero en esa dirección no conocen al destinatario.';
  // hora = '08:04 a.m.';
  // fecha = '17/02/24';

  ngOnInit(): void {
    if (!this.guia) {
      console.warn('No se recibió número de guía como input.');
      return;
    }

    this.reclamoService.obtenerInfoEntrega(this.guia).subscribe({
      next: (res) => {
        if (res.operacionExitosa) {
          this.dataEntrega = res.resultado;
        } else {
          console.warn('Respuesta recibida pero no exitosa:', res.mensaje);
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
    return match ? match[0] : nota;
  }
}
