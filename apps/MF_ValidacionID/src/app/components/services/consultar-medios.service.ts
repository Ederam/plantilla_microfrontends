import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "../../../environments/environment.development";

@Injectable({ providedIn: 'root' })

export class ConsultarMediosService {

    constructor(private http: HttpClient) {}
    
    private baseUrl =`${environment.UrlMicroServicioValidacion}`;

    ConsultarMedios(guid:string, numeroGuia:string, actor:number): Observable<any> {
        const body = {
            guid: guid,
            guia: numeroGuia,
            tipoPersona: actor
        };

        return this.http.post(`${this.baseUrl}${'Contacto/ConsultarContacto'}`, body);
    }
}