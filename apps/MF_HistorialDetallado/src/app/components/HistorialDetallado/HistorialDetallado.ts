import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { RespuestaDto } from '../../modelos/modelosHistorialDetallado';
import { PDFDocument } from 'pdf-lib';
import html2canvas from 'html2canvas';
import { constantesHistorialDetallado } from '../../constantes/constantesHistorialDetallado';
import { ConsultarHistoricoService } from '../../Services/consultarHistorico.service';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { ConsultarGuiasService } from '../../Services/Consultar-guias.service';
import { environment } from 'apps/MF_HistorialDetallado/src/enviroments/environment.development';

@Component({
  selector: 'app-historial-detallado',
  imports: [CommonModule, RouterModule, HttpClientModule],
  templateUrl: './HistorialDetallado.html',
  styleUrl: './HistorialDetallado.css',
  standalone: true,
})
export class HistorialDetallado {
  private readonly _historicoService = inject(ConsultarHistoricoService);
  private readonly bus = inject(MessageBusService);
  private readonly _ConsultarGuias = inject(ConsultarGuiasService);
  private rutaInicio = `${environment.rutaInicio}`;
  historico: any = [];
  ngOnInit(): void {
    this.bus.handle(
      'MF_HistorialDetallado:BuscarHistorial',
      async (payload) => {
        const urlParams = new URLSearchParams(window.location.search);
        const emp = urlParams.get('emp') ?? '';
        this.obtenerHistorico(emp, (payload as any).data.guia);
      }
    );
  }

  obtenerHistorico(guid: string, guia: string): void {
    this.historico = [];
    this._historicoService
      .ConsultarHistorico(guid, guia)
      .subscribe((data: any) => {
        console.log('data: ', data);
        if ((data as any).operacionExitosa) {
          this.historico = data.resultado.historialAgrupadoPorDia;
        }
      });
  }

  async cerrar() {
    await this.bus.request<RespuestaDto>(
      'MF_OrquestadorPrincipal:accionadorMF',
      { accion: '', data: {} }
    );
  }
  
  buscarGuia(guia: string): void {
    this._ConsultarGuias.ConsultarGuias(guia).subscribe({
      next: (resp) => this.procesarRespuesta(resp),
      error: () => {},
    });
  }

  private procesarRespuesta(resp: any): void {
    if (!resp?.operacionExitosa) {
      return;
    }

    window.location.assign(`${this.rutaInicio}?emp=${resp.resultado.guid}`);
  }
  
  async descargar() {
    const container = document.getElementById('historialDetallado');
    if (!container) return;

    const secciones = Array.from(container.children) as HTMLElement[];

    const base64PDF = constantesHistorialDetallado.membreteInterR;
    const byteArray = new Uint8Array(
      [...atob(base64PDF)].map((c) => c.charCodeAt(0))
    );
    const membreteBase = await PDFDocument.load(byteArray);
    const finalPdf = await PDFDocument.create();

    const maxPageHeightPx = 1123;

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

    for (const grupo of grupos) {
      const tempContainer = document.createElement('div');
      tempContainer.style.backgroundColor = 'transparent';
      tempContainer.style.width = '794px';
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      tempContainer.style.fontSize = '16px';
      tempContainer.style.display = 'block';
      tempContainer.style.overflow = 'hidden';
      tempContainer.style.boxSizing = 'border-box';
      tempContainer.style.padding = '0';
      tempContainer.style.margin = '0';

      grupo.forEach((nodo) => {
        const clone = nodo.cloneNode(true) as HTMLElement;
        clone.style.marginBottom = '0';
        clone.style.paddingBottom = '0';
        tempContainer.appendChild(clone);
      });

      document.body.appendChild(tempContainer);

      //  Esperar un frame para que el DOM calcule tamaño real
      await new Promise((res) => requestAnimationFrame(res));

      const renderedHeight = tempContainer.offsetHeight;

      // Limitar altura visible si se excede
      const maxPxHeight = 1100;
      tempContainer.style.maxHeight = `${maxPxHeight}px`;

      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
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

      const membreteHeight = 90;
      const availableHeight = pdfHeight - membreteHeight;

      let scale = pdfWidth / imgOriginalWidth;
      let scaledHeight = imgOriginalHeight * scale;

      if (scaledHeight > availableHeight) {
        scale = availableHeight / imgOriginalHeight;
        scaledHeight = imgOriginalHeight * scale;
      }

      const scaledWidth = imgOriginalWidth * scale;

      const x = (pdfWidth - scaledWidth) / 2;

      // centrado vertical opcional SOLO si hay mucho espacio
      let y = membreteHeight;
      const espacioSobrante = availableHeight - scaledHeight;

      if (espacioSobrante > 100) {
        y += espacioSobrante / 2; // centrado visual dentro del área útil
      }

      page.drawImage(pngImage, {
        x,
        y,
        width: scaledWidth,
        height: scaledHeight,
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
