import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ResponseGuiasDetalle } from 'shared/src/lib/interfaces/response-guia-detalle.interface';

@Injectable({
  providedIn: 'root',
})
export class ConsultarGuiasDetalleService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.url.baseUrlConsultaGuias}${environment.path.obtenerConsultaGuiasPath}`;

  getGuiasDetalle(
    idConsulta: string,
    numeroGuia: string
  ): Observable<ResponseGuiasDetalle> {
    const url = `${this.baseUrl}/InformacionDetallada/InformacionDetallada`;
    return this.http.post<ResponseGuiasDetalle>(url, {
      idConsulta,
      numeroGuia,
    });
  }
}
