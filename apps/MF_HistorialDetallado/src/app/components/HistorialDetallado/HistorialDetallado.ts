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
  styleUrl: './HistorialDetallado.scss',
  standalone: true,
})
export class HistorialDetallado {
  private readonly _historicoService = inject(ConsultarHistoricoService);
  private readonly bus = inject(MessageBusService);
  private readonly _ConsultarGuias = inject(ConsultarGuiasService);
  private rutaInicio = `${environment.rutaInicio}`;
  historico: any = [];
  loading = true;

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
        if ((data as any).operacionExitosa) {
          this.historico = data.resultado.historialAgrupadoPorDia;
          this.loading = false;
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
  
  toNombrePropio(texto: string) {
  if (!texto) return "";
    return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
  }

  async descargar() {
    this.loading = true;
    const container = document.getElementById('historialDetallado');
    if (!container) return;

    const secciones = Array.from(container.children) as HTMLElement[];

    // === 1) Cargar membrete base y crear PDF final
    const base64PDF = constantesHistorialDetallado.membreteInterR;
    const byteArray = new Uint8Array(
      [...atob(base64PDF)].map((c) => c.charCodeAt(0))
    );
    const templatePdf = await PDFDocument.load(byteArray);
    const finalPdf = await PDFDocument.create();

    // === 2) Particionar DOM en "páginas"
    const MAX_PAGE_HEIGHT_PX = 1123;
    const grupos: HTMLElement[][] = [];
    let grupoActual: HTMLElement[] = [];
    let alturaAcumulada = 0;

    for (const seccion of secciones) {
      const altura = seccion.scrollHeight;
      if (
        alturaAcumulada + altura > MAX_PAGE_HEIGHT_PX &&
        grupoActual.length > 0
      ) {
        grupos.push(grupoActual);
        grupoActual = [];
        alturaAcumulada = 0;
      }
      grupoActual.push(seccion);
      alturaAcumulada += altura;
    }
    if (grupoActual.length > 0) grupos.push(grupoActual);

    // === 3) Render por grupo -> página PDF
    for (const grupo of grupos) {
      // Contenedor temporal para html2canvas
      const temp = document.createElement('div');
      Object.assign(temp.style, {
        backgroundColor: 'transparent',
        width: '794px', // ancho fijo para consistencia
        position: 'absolute',
        left: '-9999px',
        top: '0',
        fontSize: '16px',
        display: 'block',
        overflow: 'hidden',
        boxSizing: 'border-box',
        padding: '0',
        margin: '0',
      } as CSSStyleDeclaration);

      grupo.forEach((nodo) => {
        const clone = nodo.cloneNode(true) as HTMLElement;
        clone.style.marginBottom = '0';
        clone.style.paddingBottom = '0';
        temp.appendChild(clone);
      });
      document.body.appendChild(temp);
      await new Promise((r) => requestAnimationFrame(r));

      // Limitar altura visible para evitar scrolls extraños
      const MAX_PX_HEIGHT = 1100;
      temp.style.maxHeight = `${MAX_PX_HEIGHT}px`;

      const canvas = await html2canvas(temp, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      temp.remove();

      // === 4) Nueva página desde el template
      // (copiamos la 1ra página del membrete para cada hoja)
      const [templatePage] = await finalPdf.copyPages(templatePdf, [0]);
      const page = templatePage;
      const pdfW = page.getWidth();
      const pdfH = page.getHeight();

      const CONTENT_BOX_LEFT = 70; // antes 40
      const CONTENT_BOX_RIGHT = 70; // antes 40
      const CONTENT_BOX_TOP = 180; // antes 140
      const CONTENT_BOX_BOTTOM = 110; // antes 70

      const boxW = pdfW - CONTENT_BOX_LEFT - CONTENT_BOX_RIGHT;
      const boxH = pdfH - CONTENT_BOX_TOP - CONTENT_BOX_BOTTOM;

      // === 6) Escalado "contain" + colchón de seguridad
      const png = await finalPdf.embedPng(imgData);
      const imgW = canvas.width;
      const imgH = canvas.height;

      const sx = boxW / imgW;
      const sy = boxH / imgH;
      let scale = Math.min(sx, sy);

      // colchón para que nada toque los bordes (ajusta 0.96–0.99)
      scale *= 0.98;

      const drawW = imgW * scale;
      const drawH = imgH * scale;

      // CAMBIO PRINCIPAL: Posicionar desde la parte superior con un pequeño margen
      const MARGIN_TOP = 15; // Margen adicional para evitar que la línea se salga
      const x = CONTENT_BOX_LEFT + (boxW - drawW) / 2; // mantener centrado horizontalmente
      const y = pdfH - CONTENT_BOX_TOP - drawH - MARGIN_TOP; // posicionar desde arriba con margen (restando para bajar)

      page.drawImage(png, { x, y, width: drawW, height: drawH });
      finalPdf.addPage(page);
    }

    // === 7) Descargar
    const pdfBytes = await finalPdf.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'Histórico sigue tu envío.pdf';
    link.click();
    this.loading = false
  }
}
