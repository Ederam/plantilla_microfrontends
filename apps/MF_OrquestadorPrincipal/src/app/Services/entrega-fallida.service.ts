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
  private baseUrl = environment.UrlMicroServicioEvidencias; // Configurado en environment.ts

  /**
   * Obtiene el detalle de un intento fallido de entrega desde la API.
   */
  obtenerDetalle(guia: string): Observable<DetalleEntregaFallida> {
    const url = `${this.baseUrl}/entrega-fallida/${guia}`;

    return this.http.get<ApiResponse<EvidenciaEntrega>>(url).pipe(
      map((response) => {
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

        // Convertir la ruta UNC a URL web
        const evidenciaUrl = r.arvRutaArchivo;
        // ruta de imagen cuando no hay imagen
        //\\Reporcontroller\Imagenes\NoImagen\NoImagen.png
        //const evidenciaUrl = this.convertirRutaCompartida(r.arvRutaArchivo);

        return {
          guia,
          destino: '', // Lo puedes obtener de otro servicio si aplica
          motivo: r.vodDescripcionTipoEvidenciaDevolucion,
          fechaIntento: soloFecha,
          hora: soloHora,
          evidenciaUrl,
        };
      })
    );
  }

  //este metodo consumiria el api, aunque falta ajustar
  //http://localhost:5250/Evidencias/api/v1/Imagenes/NoImagen.png
  //http://localhost:5250/Evidencias/api/v1/Imagenes/NoImagen.png
  getImagen(nombreArchivo: string): Observable<Blob> {
    //nombreArchivo = '700079119360-1.Png';//'NoImagen.png';
    nombreArchivo = 'NoImagen.png';
    //let urlTest =`http://localhost:5250/Evidencias/api/v1/imagenes/${nombreArchivo}`
    let urlTest =`http://localhost:5250/Evidencias/api/v1/imagenes/${nombreArchivo}`
    console.log('URL de la imagen:', urlTest);
    
    return this.http.get(urlTest, {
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
