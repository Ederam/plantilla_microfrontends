import { inject, Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http"
import { environment } from '../src/environments/environment';
import { Observable } from 'rxjs';
import { ResponseGuias } from '../src/interfaces/response-guias.interface';

@Injectable({
  providedIn: 'root'
})

export class ConsultarGuiasService {
  private http = inject(HttpClient)
  private baseUrl = `${environment.baseUrlConsultaGuias}`;

  getGuias(idConsulta: string): Observable<ResponseGuias> {
    console.log(this.baseUrl)
    console.log(idConsulta)
  const url = `${this.baseUrl}/ResultadoConsulta/ConsultarGuias`;
  return this.http.post<ResponseGuias>(url, { idConsulta });
}

};
