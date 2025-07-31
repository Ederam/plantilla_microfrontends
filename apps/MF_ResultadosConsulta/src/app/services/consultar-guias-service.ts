import { inject, Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http"
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ResponseGuias } from 'shared/src/lib/interfaces/response-guias.interface';


@Injectable({
  providedIn: 'root'
})

export class ConsultarGuiasService {
  private http = inject(HttpClient)
  private baseUrl = `${environment.baseUrlConsultaGuias}`;

  getGuias(idConsulta: string): Observable<ResponseGuias> {
  const url = `${this.baseUrl}/ResultadoConsulta/ConsultarGuias`;
  return this.http.post<ResponseGuias>(url, { idConsulta });
}};
