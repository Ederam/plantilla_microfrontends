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
  private baseUrl = `${environment.url.baseUrlConsultaGuias}${environment.path.obtenerConsultaGuiasPath}`;

  getGuias(idConsulta: string): Observable<ResponseGuias> {
  const url = `${this.baseUrl}${environment.subPath.consultaGuias}`;  
  let response =  this.http.post<ResponseGuias>(url, { idConsulta });
  response.subscribe(resp => {console.log(resp);})
  
  return response
  
  
}};
