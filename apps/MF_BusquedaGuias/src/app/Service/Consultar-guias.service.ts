import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../enviroments/environment.development";

@Injectable({ providedIn: 'root' })

export class ConsultarGuiasService {
private baseUrl =`${environment.UrlMicroServicioConsultarGuias}`;
  constructor(private http: HttpClient) { }


  ConsultarGuias(guias:string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${'Guias/ConsultarGuias?guiasCsv='}${guias}`);
  }
}