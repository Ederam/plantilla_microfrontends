import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import * as pdfjsLib from 'pdfjs-dist';
import { MessageBusService } from '@sigue-tu-envio/event-bus';
import { ParametrosValidacionToken } from 'shared/src/lib/interfaces/parametros-validacion-token.interface';
import { RespuestaDto } from '../../modelos/modelosOrquestador';
import { ComprobanteEnvioService } from '../../Services/comprobante-envio.service';
import { firstValueFrom } from 'rxjs';

(
  pdfjsLib as typeof pdfjsLib & { GlobalWorkerOptions: any }
).GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

@Component({
  selector: 'mi-org-comprobante-envio',
  imports: [CommonModule],
  // ...existing code...
  templateUrl: './comprobante-envio.html',
  styleUrl: './comprobante-envio.scss',
})
export class ComprobanteEnvio implements OnInit, AfterViewInit {
  private bus = inject(MessageBusService);
  private ComprobanteEnvioService = inject(ComprobanteEnvioService);

  @ViewChild('canvas', { static: false })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  guiaBase64 = '';
  guiaGlobal = '';
  guidGlobal = '';
  actorValidacion = '';
  imagenBase64: SafeResourceUrl = '';
  operacionExitosa = true;
  sanitizer = inject(DomSanitizer);

  loading = false;

  async ngOnInit(): Promise<void> {
    await this.bus.handle(
      'Comprobante_Envio:recibirGuia',
      async (payload: any) => {
        const datos: ParametrosValidacionToken =
          payload.data as ParametrosValidacionToken;

        this.actorValidacion = datos.actor || '';
        this.guiaGlobal = datos.guia;
        this.guidGlobal = datos.guid;

        // Cargar la guía al inicializar el componente
        await this.cargarGuia(this.guidGlobal, this.guiaGlobal);

        if (this.canvasRef?.nativeElement) {
          await this.renderizarPdf(
            this.guiaBase64,
            this.canvasRef.nativeElement
          );
        }
      }
    );
  }

  ngAfterViewInit(): void {
    if (!this.guiaBase64) return;
    this.loading = true;

    // Configurar el worker de PDF.js

    try {
      const pdfData = atob(this.guiaBase64);
      const loadingTask = pdfjsLib.getDocument({ data: pdfData });

      loadingTask.promise
        .then((pdf) => pdf.getPage(1))
        .then((page) => {
          const canvas = this.canvasRef?.nativeElement;
          const context = canvas.getContext('2d', { willReadFrequently: true });

          if (!context) throw new Error('Referencia al canvas no encontrada');

          const viewport = page.getViewport({ scale: 1.5 });
          canvas.width = viewport.width;
          canvas.height = viewport.height;

          return page.render({ canvasContext: context, viewport }).promise;
        })
        .catch((err) => console.error('Error al cargar PDF:', err))
        .finally(() => (this.loading = false));
    } catch (err) {
      console.error('Error al procesar el PDF:', err);
      this.loading = false;
    }
  }

  async renderizarPdf(base64Pdf: string, canvas: HTMLCanvasElement) {
    try {
      const pdfData = atob(base64Pdf);
      const uint8Array = new Uint8Array(pdfData.length);
      for (let i = 0; i < pdfData.length; i++) {
        uint8Array[i] = pdfData.charCodeAt(i);
      }

      //2. Cargar documento PDF
      const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
      const pdf = await loadingTask.promise;

      //3. Obtener la primera página
      const page = await pdf.getPage(1);

      //4. Configurar virewport
      const scale = 1.5;
      const viewport = page.getViewport({ scale });

      //5. Preparar canvas usando las dimensiones de la página
      const context = canvas.getContext('2d', { willReadFrequently: true });
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      //6. Renderizar la página en el canvas
      await page.render({ canvasContext: context!, viewport }).promise;

      console.log('PDF renderizado correctamente en el canvas.');
    } catch (error) {
      console.error('Error al renderizar el PDF:', error);
    }
  }

  async cargarGuia(guid: string, guia: string): Promise<void> {
    try {
      const resp = await firstValueFrom(
        this.ComprobanteEnvioService.generarEtiqueta(guid, guia)
      );

      if (resp.operacionExitosa && resp.resultado?.etiquetaGuia) {
        this.operacionExitosa = true;
        this.guiaBase64 = resp.resultado.etiquetaGuia;
      } else {
        this.operacionExitosa = false;
        this.guiaBase64 = '';
      }
    } catch (error) {
      console.error('Error al cargar la guía:', error);
      this.operacionExitosa = false;
      throw error; // Re-throw the error to handle it in the calling function
    }
  }

  cerrarModal() {
    this.bus.request<RespuestaDto>('MF_OrquestadorPrincipal:accionadorMF', {
      accion: '' /*Se deja en blanco para cerrarlo*/,
      data: {},
    });
  }
}
