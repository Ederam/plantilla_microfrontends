import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environments/environment.development";
import { Observable } from "rxjs";

@Injectable({ providedIn: 'root' })

export class GenerarOtpService {
    private baseUrl =`${environment.UrlMicroServicioValidacion}`;
    private http = inject(HttpClient);

    GenerarOtp(guid:string, numeroGuia:string, actor:number, medio:number): Observable<any> {
        const body = {
            guid: guid,
            guia: numeroGuia,
            tipoPersona: actor,
            medio: medio
        };
       return this.http.post(`${this.baseUrl}${'Contacto/GenerarOtp'}`, body); 
    }
}