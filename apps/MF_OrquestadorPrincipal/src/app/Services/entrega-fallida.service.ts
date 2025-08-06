// 📂 entrega-fallida.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  DetalleEntregaFallida,
  EvidenciaEntrega,
} from '../modelos/entrega-fallida.model';

@Injectable({ providedIn: 'root' })
export class EntregaFallidaService {
  private http = inject(HttpClient);
  //private baseUrl = environment.UrlMicroServicioEvidencias; // Configurado en environment.ts
  //private baseUrlImagenes = environment.UrlMicroServicioEvidenciasImagen; // Configurado en environment.ts
  private baseUrlImagenes = environment.baseUrlMSEvidencias; // Configurado en environment.ts

  /**
   * Obtiene el detalle de un intento fallido de entrega desde la API.
   */
  obtenerDetalle(guia: string): Observable<DetalleEntregaFallida> {
    const url = `${this.baseUrlImagenes}/entrega-fallida/${guia}`;
    console.log('URL de detalle:', url);
    
    // http://localhost:5250/Evidencias/api/v1/Imagenes?numeroGuia
    // url en servicio http://localhost:5250/Evidencias/api/v1/Imagenes/ObtenerImagen?numeroGuia=700012166938
    const urlObtenerImagenes = `${this.baseUrlImagenes}Imagenes?numeroGuia`;

    return this.http.get<ApiResponse<EvidenciaEntrega>>(url).pipe(
      map((response) => {
        console.log('Respuesta del API:', response);
        
        if (!response.operacionExitosa || !response.resultado) {
          throw new Error(response.mensaje || 'No se pudo obtener el detalle');
        }

        const r = response.resultado;

        // Convertir fecha/hora
        const fechaObj = new Date(r.vodFechaGrabacion);
        const soloFecha = fechaObj.toLocaleDateString('es-CO');
        const soloHora = fechaObj.toLocaleTimeString('es-CO', {
          hour: '2-digit',
          minute: '2-digit',
        });

        const evidenciaUrl = r.arvRutaArchivo;

        return {
          guia,
          destino: r.destino ?? '',
          motivo: r.vodDescripcionTipoEvidenciaDevolucion ?? '',
          fechaIntento: soloFecha,
          hora: soloHora,
          evidenciaUrl: '',
          origen: r.origen ?? '',
          fechaEstimada: r.fechaEstimadaEntrega ?? '',
          fechaCreacion: r.fechaCreacionGuia ?? '',
        };
      })
    );
  }

  //este metodo consumiria el api, aunque falta ajustar
  // getImagen_Old(guia: string): Observable<Blob> {
  //   const url = `${this.baseUrlImagenes}/entrega-fallida/${guia}`;
  //   console.log('URL de la imagen:', url);
  //   return this.http.get(`${url}=${guia}`, {
  //     responseType: 'blob',
  //   });
  // }
  // CORRECTO: solo una vez el parámetro
  // http://localhost:5250/Evidencias/api/v1/Imagenes?numeroGuia
    // url en servicio http://localhost:5250/Evidencias/api/v1/Imagenes/ObtenerImagen?numeroGuia=700012166938
  getImagen(guia: string): Observable<Blob> {
    const url = `${this.baseUrlImagenes}Imagenes/ObtenerImagen?numeroGuia=${guia}`;
    console.log('URL de la imagen:', url);
    return this.http.get(url, {
      responseType: 'blob',
    });
  }

  /**
   * Convierte una ruta UNC de Windows a una URL accesible por HTTP.
   * Ejemplo: "\\Servidor\Carpeta\archivo.png" -> "https://mi-servidor/Carpeta/archivo.png"
   */
  private convertirRutaCompartida(ruta: string): string {
    return `https://mi-servidor/${
      ruta
        .replace(/\\\\/g, '') // quitar doble barra inicial
        .replace(/\\/g, '/') // cambiar \ por /
    }`;
  }
}
export type { DetalleEntregaFallida };
