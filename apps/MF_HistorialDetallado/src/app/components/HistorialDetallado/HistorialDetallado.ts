import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../../modelos/modelosHistorialDetallado';
import { PDFDocument } from 'pdf-lib';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { constantesHistorialDetallado } from '../../constantes/constantesHistorialDetallado';

@Component({
  selector: 'app-historial-detallado',
  imports: [CommonModule],
  templateUrl: './HistorialDetallado.html',
  styleUrl: './HistorialDetallado.css',
})
export class HistorialDetallado {
  constructor(private bus: MessageBusService) {}
  ngOnInit(): void {
    this.bus.handle(
      'MF_HistorialDetallado:BuscarHistorial',
      async (payload) => {}
    );
  }
  async cerrar() {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '' /*Se deja en blanco para cerrarlo*/, data: {} }
    );
  }
  async descargar() {
    const container = document.getElementById('historialDetallado');
    if (!container) return;

    const secciones = Array.from(container.children) as HTMLElement[];

    // Cargar membrete (base64 sin encabezado "data:application/pdf;base64,")
    const base64PDF = constantesHistorialDetallado.membreteInterR;
    const byteArray = new Uint8Array(
      [...atob(base64PDF)].map((c) => c.charCodeAt(0))
    );
    const membreteBase = await PDFDocument.load(byteArray);
    const finalPdf = await PDFDocument.create();

    // Altura máxima útil por página (ajustable)
    const maxPageHeightPx = 1123;

    // Agrupar secciones por altura real
    const grupos: HTMLElement[][] = [];
    let grupoActual: HTMLElement[] = [];
    let alturaAcumulada = 0;

    for (const seccion of secciones) {
      const altura = seccion.scrollHeight;

      if (
        alturaAcumulada + altura > maxPageHeightPx &&
        grupoActual.length > 0
      ) {
        grupos.push(grupoActual);
        grupoActual = [];
        alturaAcumulada = 0;
      }

      grupoActual.push(seccion);
      alturaAcumulada += altura;
    }

    if (grupoActual.length > 0) {
      grupos.push(grupoActual);
    }

    // Renderizar cada grupo de secciones en una nueva página
    for (const grupo of grupos) {
      const tempContainer = document.createElement('div');
      tempContainer.style.backgroundColor = 'transparent';
      tempContainer.style.padding = '20px';
      tempContainer.style.width = '794px'; // A4 width in px at 96 DPI
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      tempContainer.style.fontSize = '16px';

      grupo.forEach((nodo) => {
        tempContainer.appendChild(nodo.cloneNode(true));
      });

      document.body.appendChild(tempContainer);

      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        backgroundColor: null,
      });

      const imgData = canvas.toDataURL('image/png');

      const tempPdf = await PDFDocument.load(byteArray);
      const [basePage] = await finalPdf.copyPages(tempPdf, [0]);
      const page = basePage;

      const pdfWidth = page.getWidth();
      const pdfHeight = page.getHeight();

      const pngImage = await finalPdf.embedPng(imgData);

      const imgOriginalWidth = canvas.width;
      const imgOriginalHeight = canvas.height;

      // Márgenes
      const membreteHeight = 90; // espacio para membrete en mm
      const maxImgHeight = pdfHeight - membreteHeight;

      // Escalar por ancho como base
      // Escalar solo si la imagen es más grande que el área disponible
      let scale = pdfWidth / imgOriginalWidth;
      const scaledHeight = imgOriginalHeight * scale;

      // Si la altura escalada es mayor al espacio útil, ajustamos por alto
      if (scaledHeight > maxImgHeight) {
        scale = maxImgHeight / imgOriginalHeight;
      }

      const imgWidth = imgOriginalWidth * scale;
      const imgHeight = imgOriginalHeight * scale;

      const x = 0;
      const y = membreteHeight; // Siempre debajo del membrete

      page.drawImage(pngImage, {
        x,
        y,
        width: imgWidth,
        height: imgHeight,
      });

      finalPdf.addPage(page);
      tempContainer.remove();
    }

    const pdfBytes = await finalPdf.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'Histórico sigue tu envío.pdf';
    link.click();
  }
}
