import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ValidacionService } from "../validacion/validacion.service";
import { environment } from "../../../environments/environment.development";

@Injectable({ providedIn: 'root' })

export class ConsultarMediosService {
    private baseUrl =`${environment.UrlMicroServicioValidacion}`;
    private validacionService = inject(ValidacionService);
    private http = inject(HttpClient);

    ConsultarMedios(guid:string, numeroGuia:string, actor:number): Observable<any> {
        const body = {
            guid: guid,
            guia: numeroGuia,
            tipoPersona: actor
        };

        return this.http.post(`${this.baseUrl}${'Contacto/ConsultarContacto'}`, body);
    }
}