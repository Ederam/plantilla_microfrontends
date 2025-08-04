import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ValidacionService } from "../validacion/validacion.service";
import { environment } from "../../../environments/environment.development";

@Injectable({ providedIn: 'root' })

export class ValidarOtpService {
    private baseUrl =`${environment.UrlMicroServicioValidacion}`;
    private validacionService = inject(ValidacionService);
    private http = inject(HttpClient);

    ValidarOtp(guid:string, numeroGuia:string, actor:number, medio:number, otp:string): Observable<any> {
        const body = {
            otp: otp,
            guid: guid,
            guia: numeroGuia,
            tipoPersona: actor,
            medio: medio
        };

        return this.http.post(`${this.baseUrl}${'Contacto/ValidarOtp'}`, body);
    }
}