import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../../modelos/modelosHistorialDetallado';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

@Component({
  selector: 'app-historial-detallado',
  imports: [CommonModule],
  templateUrl: './HistorialDetallado.html',
  styleUrl: './HistorialDetallado.css',
})
export class HistorialDetallado {
  constructor(private bus: MessageBusService) {}
  mostrar: boolean = true;
  ngOnInit(): void {
    this.bus.handle(
      'MF_HistorialDetallado:BuscarHistorial',
      async (payload) => {
      }
    );
  }
  async cerrar() {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '' /*Se deja en blanco para cerrarlo*/, data: {} }
    );
  }
  descargar() {
    const element = document.getElementById('historialDetallado');
    if (!element) return;

    html2canvas(element).then((canvas) => {
      this.mostrar = false;
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('Histórico sigue tu envío.pdf');
      this.mostrar = true;
    });
  }
}
